import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { drawable } from '../theme/tokens';
import { RevealOnEnter } from './RevealOnEnter';

export function Section({
  id,
  title,
  count,
  children,
}: {
  id: string;
  title: string;
  /** What the section holds, in words: "14 plugins", not a bare 14. */
  count?: string;
  children: ReactNode;
}) {
  return (
    <Container
      component="section"
      id={id}
      aria-labelledby={`${id}-title`}
      maxWidth="lg"
      sx={{ py: { xs: 6, md: 7 } }}
    >
      <RevealOnEnter>
        <Stack
          direction="row"
          spacing={2}
          data-draw
          sx={{
            alignItems: 'baseline',
            mb: { xs: 4, md: 5 },
            pb: 1.5,
            position: 'relative',
            ...drawable('bottom'),
          }}
        >
          <Typography id={`${id}-title`} variant="h4" component="h2" sx={{ flexGrow: 1 }}>
            {title}
          </Typography>
          {count && (
            <Box
              component="span"
              sx={{ color: 'text.secondary', fontSize: '1rem', textAlign: 'end' }}
            >
              {count}
            </Box>
          )}
        </Stack>
      </RevealOnEnter>
      {children}
    </Container>
  );
}
