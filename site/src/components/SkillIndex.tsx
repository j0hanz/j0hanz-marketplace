import Accordion from '@mui/material/Accordion';
import Box from '@mui/material/Box';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography, { type TypographyProps } from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { type ReactNode, useState } from 'react';
import { ExpandMoreIcon } from '../icons';
import { capabilities, summary, totals as totalsFor } from '../capability';
import { countLabel, type Plugin } from '../site';
import { codeSx, lit, srOnly, tag } from '../theme/tokens';
import { CountChips } from './CountChips';
import { RevealOnEnter } from './RevealOnEnter';
import { Section } from './Section';

const MODEL_LOADED = 'The agent auto-loads this skill. It is not a user-facing slash command.';

const tagSx = { ...tag, py: 0.5 } as const;

/** Metadata voice beside a name: the kind of entry, or the hint it takes. */
const Tag = (props: TypographyProps) => (
  <Typography component="span" variant="caption" color="textSecondary" sx={tagSx} {...props} />
);

/** The row shell: whatever the caller lines up on top, its description beneath. */
function Entry({ description, children }: { description: string; children: ReactNode }) {
  return (
    <ListItem disableGutters alignItems="flex-start">
      <ListItemText
        slotProps={{
          primary: { component: 'div' },
          secondary: { sx: { mt: 0.5, maxWidth: '72ch' } },
        }}
        primary={
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{ flexWrap: 'wrap', alignItems: 'center' }}
          >
            {children}
          </Stack>
        }
        secondary={description}
      />
    </ListItem>
  );
}

export function SkillIndex({ visible, searching }: { visible: Plugin[]; searching: boolean }) {
  const isDesktop = useMediaQuery((t) => t.breakpoints.up('md'));
  // A plugin that ships only hooks has nothing to list, and its row would open on nothing.
  const listed = visible.filter((plugin) => summary(plugin) !== '');
  const firstPluginName = listed[0]?.name;
  // Named rather than dropped in silence, so a plugin showing in the grid above is
  // never reported as filtered out here.
  const unlisted = visible
    .filter((plugin) => summary(plugin) === '')
    .map((plugin) => plugin.displayName);
  const note =
    unlisted.length > 0 &&
    `${new Intl.ListFormat('en').format(unlisted)} ${unlisted.length === 1 ? 'ships' : 'ship'} no skills, agents or MCP servers to list.`;
  // The visitor's own open and close choices, dropped when a search starts or ends
  // so every row follows the new default. Controlled rather than re-keyed: a
  // remount loses the row's reveal state and repaints it hidden.
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const [wasSearching, setWasSearching] = useState(searching);
  if (searching !== wasSearching) {
    setWasSearching(searching);
    setOpened({});
  }

  const totals = totalsFor(visible);

  return (
    <Section
      id="skills"
      title="Capabilities"
      count={totals
        .filter(({ total }) => total > 0)
        .map(({ label, total }) => countLabel(total, label))
        .join(', ')}
    >
      {listed.length === 0 ? (
        <Typography
          variant="body1"
          color="textSecondary"
          sx={{ py: 6, px: 3, bgcolor: 'background.paper' }}
        >
          {note || 'Nothing to list while the plugins above are filtered out.'}
        </Typography>
      ) : (
        <>
          <RevealOnEnter>
            {listed.map((plugin) => {
              const openByDefault = searching
                ? plugin.name === firstPluginName
                : isDesktop && plugin.name === firstPluginName;
              return (
                <Accordion
                  key={plugin.name}
                  expanded={opened[plugin.name] ?? openByDefault}
                  onChange={(_, open) => setOpened((prev) => ({ ...prev, [plugin.name]: open }))}
                  disableGutters
                  square
                  elevation={0}
                  data-reveal
                  sx={{
                    bgcolor: 'background.paper',
                    mb: 0.5,
                    '&::before': { display: 'none' },
                    '&.Mui-expanded': { boxShadow: lit('left') },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-label={`${plugin.displayName}: ${summary(plugin)}`}
                    sx={{
                      px: { xs: 1.5, sm: 2 },
                      '& .MuiAccordionSummary-content': { flexWrap: 'wrap', gap: 1, minWidth: 0 },
                    }}
                  >
                    <Typography
                      component="span"
                      variant="h6"
                      sx={{ flexGrow: 1, minWidth: 0, fontSize: '1rem', overflowWrap: 'anywhere' }}
                    >
                      {plugin.displayName}
                    </Typography>
                    <Stack
                      direction="row"
                      spacing={1}
                      useFlexGap
                      aria-hidden
                      sx={{ mr: 2, maxWidth: 1, flexWrap: 'wrap', alignSelf: 'center' }}
                    >
                      <CountChips plugin={plugin} />
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: { xs: 1.5, sm: 2 }, pt: 0 }}>
                    <List disablePadding>
                      {capabilities(plugin).flatMap(({ kind, entries }) =>
                        entries.map((entry) => (
                          <Entry key={`${kind}:${entry.name}`} description={entry.description}>
                            {entry.note === 'model-loaded' && (
                              <Tooltip title={MODEL_LOADED}>
                                <Tag tabIndex={0}>
                                  model-loaded
                                  <Box component="span" sx={srOnly}>
                                    . {MODEL_LOADED}
                                  </Box>
                                </Tag>
                              </Tooltip>
                            )}
                            <Typography component="code" variant="body2" sx={codeSx}>
                              {entry.name}
                            </Typography>
                            {entry.hint && (
                              <Tag component="code" sx={codeSx}>
                                {entry.hint}
                              </Tag>
                            )}
                            {entry.tag && <Tag>{entry.tag}</Tag>}
                          </Entry>
                        )),
                      )}
                    </List>
                  </AccordionDetails>
                </Accordion>
              );
            })}
          </RevealOnEnter>
          {note && (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
              {note}
            </Typography>
          )}
        </>
      )}
    </Section>
  );
}
