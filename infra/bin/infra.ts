#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { FeedbackStack } from '../lib/infra-stack';

const app = new cdk.App();
new FeedbackStack(app, 'FeedbackStack');