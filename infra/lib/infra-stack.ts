import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as secrets from 'aws-cdk-lib/aws-secretsmanager';

export class FeedbackStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // In-memory storage is wiped between Lambda runs, so production uses
    // DynamoDB behind the same FeedbackStore interface.
    const table = new dynamodb.Table(this, 'FeedbackTable', {
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.RETAIN, // never delete data on stack teardown
    });

    // The AI provider key lives in Secrets Manager, never in code or env files.
    const aiKey = new secrets.Secret(this, 'AnthropicApiKey');

    // Prebuilt API bundle (build step produces apps/api/dist-lambda).
    const fn = new lambda.Function(this, 'ApiFn', {
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'lambda.handler',
      code: lambda.Code.fromAsset('../apps/api/dist-lambda'),
      memorySize: 512,
      timeout: cdk.Duration.seconds(30), // model call + one retry
      environment: {
        TABLE_NAME: table.tableName,
        ANTHROPIC_SECRET_ARN: aiKey.secretArn,
      },
    });
    table.grantReadWriteData(fn);
    aiKey.grantRead(fn);

    const api = new apigw.HttpApi(this, 'HttpApi', {
      defaultIntegration: new HttpLambdaIntegration('ApiIntegration', fn),
    });

    // Static dashboard: private bucket, served only through CloudFront.
    const siteBucket = new s3.Bucket(this, 'SiteBucket', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
    });
    const cdn = new cloudfront.Distribution(this, 'Cdn', {
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(siteBucket),
      },
      defaultRootObject: 'index.html',
    });

    new cdk.CfnOutput(this, 'ApiUrl', { value: api.apiEndpoint });
    new cdk.CfnOutput(this, 'SiteUrl', { value: `https://${cdn.distributionDomainName}` });
  }
}