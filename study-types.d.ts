type StudyStep = [title: string, file: string, line: number, description: string];
type SourceLink = [label: string, file: string, line: number];
type SourceNote = { start: number; title: string; meaning: string };
type Decision = {question: string; yes: string; no: string};
type SourceRow = { syntax: string[]; decision?: Decision; parts?: Decision[]; more?: Decision[]; number: number; text: string; block: number; explanation: string; detailed: boolean };
type SourceFile = {
  path: string;
  layer: string;
  summary: string;
  scope: string;
  notes: SourceNote[];
  groups: SourceRow[][];
  links: Record<number, SourceLink[] | undefined>;
  total: number;
};
type Criterion = { id: string; label: string; checked: boolean };
type Dossier = {
  status: string;
  actor: string;
  precondition: string;
  trigger: string;
  input: string;
  outcome: string;
  scope: string;
  rule: string;
  normal: string[];
  exceptions: string[];
  criteria: Criterion[];
};
type Lesson = {
  id: string;
  title: string;
  nav: string;
  description: string;
  member: string;
  group: string;
  dossier?: Dossier;
  criteria: Criterion[];
  check: string[];
  practice: [question: string, answer: string];
  files: string[];
  steps: StudyStep[];
};
type Member = { id: string; name: string; domain: string; summary: string; count: number };
type GuidePoint = [line: number, title: string, explanation: string];
type GuideStep = { title: string; context: string; file: string; points: GuidePoint[] };
type StudySelection = {
  lesson: Lesson;
  fileId: string;
  file: SourceFile;
  rows: Map<number, SourceRow>;
  numbers: number[];
  guide: number | null;
};
interface Window {
  TICKET_BUS_STUDY: {
    files: Record<string, SourceFile>;
    lessons: Lesson[];
    members: Member[];
    guides: Record<string, GuideStep[]>;
    revision: string;
  };
}
