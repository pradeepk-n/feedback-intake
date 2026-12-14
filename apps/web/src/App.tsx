import { useEffect, useMemo, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Container, Stack, Table, TableBody,
  TableCell, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
// Type-only import: erased at build time, so no runtime coupling and no type drift.
import type { FeedbackRecord } from '../../api/src/feedback/feedback.contract';

// Counts records by one field, e.g. { bug: 2, praise: 1 }
const count = (records: FeedbackRecord[], key: 'category' | 'severity' | 'sentiment') =>
  records.reduce<Record<string, number>>((acc, r) => {
    acc[r[key]] = (acc[r[key]] ?? 0) + 1;
    return acc;
  }, {});

export default function App() {
  const [records, setRecords] = useState<FeedbackRecord[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await fetch('/api/feedback');
      setRecords(await res.json());
    } catch {
      setError('Could not reach the API. Is it running on port 3000?');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        setText('');
        await load();
      } else {
        const body = await res.json().catch(() => ({}));
        setError(body.message ?? body.code ?? 'Submission failed');
      }
    } catch {
      setError('Could not reach the API. Is it running on port 3000?');
    }
    setBusy(false);
  };

  const byCategory = useMemo(() => count(records, 'category'), [records]);
  const bySeverity = useMemo(() => count(records, 'severity'), [records]);
  const resolvedPct = records.length
    ? Math.round((records.filter((r) => r.status === 'resolved').length / records.length) * 100)
    : 0;

  const summaryCards: [string, Record<string, number>][] = [
    ['By category', byCategory],
    ['By severity', bySeverity],
  ];

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Feedback Intake
      </Typography>

      <Stack spacing={2} sx={{ mb: 3 }}>
        <TextField
          multiline
          minRows={3}
          label="Your feedback"
          value={text}
          onChange={(e) => setText(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 2000 } }}
        />
        {error && <Alert severity="error">{error}</Alert>}
        <Button variant="contained" disabled={busy || !text.trim()} onClick={submit}>
          {busy ? 'Analysing…' : 'Submit'}
        </Button>
      </Stack>

      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        {summaryCards.map(([title, data]) => (
          <Card key={title} sx={{ flex: 1 }}>
            <CardContent>
              <Typography variant="subtitle2">{title}</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                {Object.entries(data).map(([k, v]) => (
                  <Chip key={k} label={`${k}: ${v}`} />
                ))}
              </Box>
            </CardContent>
          </Card>
        ))}
        <Card sx={{ flex: 1 }}>
          <CardContent>
            <Typography variant="subtitle2">Resolved</Typography>
            <Typography variant="h4">{resolvedPct}%</Typography>
          </CardContent>
        </Card>
      </Stack>

      <Table size="small">
        <TableHead>
          <TableRow>
            {['Submitted', 'Category', 'Sentiment', 'Severity', 'Summary', 'Suggested action', 'Status'].map(
              (h) => (
                <TableCell key={h}>{h}</TableCell>
              ),
            )}
          </TableRow>
        </TableHead>
        <TableBody>
          {records.map((r) => (
            <TableRow key={r.id}>
              <TableCell>{new Date(r.submittedAt).toLocaleString()}</TableCell>
              <TableCell>{r.category}</TableCell>
              <TableCell>{r.sentiment}</TableCell>
              <TableCell>{r.severity}</TableCell>
              <TableCell>{r.summary}</TableCell>
              <TableCell>{r.suggestedAction}</TableCell>
              <TableCell>{r.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Container>
  );
}