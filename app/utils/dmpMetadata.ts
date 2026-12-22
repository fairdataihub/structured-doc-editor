import type { InjectionKey } from "vue";

// The metadata step of the /import flow: which fields it shows and where each one lives in the RDA
// JSON. The fields are the ones CDL gave a priority. Priorities 1 (required) and 2 show at once; 3 and
// 4 are `more`, unless an entry makes no sense without them (a person's name). Whatever is a list in
// the JSON can take more entries here too, at every level.

export interface MetaField {
  /** Where the value is, from the entry the field is in, e.g. "host.title". */
  path: string;
  label: string;
  kind?: "area" | "date" | "select" | "size";
  options?: (string | { label: string; value: string })[];
  /** A select that takes any number of the options. */
  multiple?: boolean;
  /** A select with so many options that it needs a search box. */
  search?: boolean;
  /** The standard takes nothing but these options. */
  strict?: boolean;
  /** What a text has to look like. */
  format?: "email" | "url" | "orcid-or-email";
  required?: boolean;
  /** Under "Show more". */
  more?: boolean;
  /** Takes the whole width. Only fields that belong together share a line. */
  full?: boolean;
  example?: string;
  help?: string;
}

/** Entries the user can add and remove. */
export interface MetaList {
  path: string;
  label: string;
  plural: string;
  /** An entry is one line of inputs, */
  row?: MetaField[];
  /** or a group of fields, when it has more to it. */
  card?: (MetaField | MetaList)[];
  more?: boolean;
}

/** A topic: either one set of fields, or entries that each have a title. */
export interface MetaSection {
  id: string;
  title: string;
  /** What it is about, for the version with every input open. */
  description: string;
  /** Nothing in it is required, so that version folds it away. */
  optional?: boolean;
  icon: string;
  items?: (MetaField | MetaList)[];
  list?: MetaList & { card: (MetaField | MetaList)[]; titlePath: string };
}

/** The CRediT roles (https://credit.niso.org), kept in the JSON as their web addresses. */
const CREDIT_ROLES = [
  "Conceptualization",
  "Data curation",
  "Formal analysis",
  "Funding acquisition",
  "Investigation",
  "Methodology",
  "Project administration",
  "Resources",
  "Software",
  "Supervision",
  "Validation",
  "Visualization",
  "Writing – original draft",
  "Writing – review & editing",
].map((label) => ({
  label,
  value: `https://credit.niso.org/contributor-roles/${label
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")}/`,
}));

const YES_NO = ["yes", "no", "unknown"];
const ORCID = "https://orcid.org/0000-0002-1825-0097";
const ROR = "https://ror.org/01234567890";

/** A list with one input per entry. `path` is where the value is inside an entry. */
const single = (
  path: string,
  label: string,
  plural: string,
  { more, ...field }: Partial<MetaField> = {},
): MetaList => ({
  path,
  label,
  plural,
  more,
  row: [{ path: "identifier", label, ...field }],
});

const affiliations = (path: string, more = false): MetaList => ({
  path,
  more,
  label: "Affiliation",
  plural: "Affiliations",
  row: [
    { path: "name", label: "Affiliation" },
    {
      path: "affiliation_id.identifier",
      label: "Affiliation ID (ROR)",
      example: ROR,
    },
  ],
});

const FUNDERS: MetaList = {
  path: "funding",
  label: "Funder",
  plural: "Funders",
  card: [
    { path: "name", label: "Funder name", full: true },
    {
      path: "funder_id.identifier",
      label: "Funder ID (ROR)",
      more: true,
      full: true,
      example: ROR,
    },
    single("grant_id", "Grant ID", "Grant IDs", { more: true }),
  ],
};

const DISTRIBUTIONS: MetaList = {
  path: "distribution",
  label: "Distribution",
  plural: "Distributions",
  card: [
    {
      path: "data_access",
      label: "Access",
      kind: "select",
      options: ["open", "shared", "closed"],
      strict: true,
      full: true,
    },
    { path: "issued", label: "Release date", kind: "date" },
    { path: "byte_size", label: "Size", kind: "size", example: "500 MB" },
    { path: "host.title", label: "Repository" },
    {
      path: "host.url",
      label: "Repository URL",
      format: "url",
      example: "https://zenodo.org",
    },
    single("host.host_id", "Repository ID", "Repository IDs", {
      example: "https://www.re3data.org/repository/r3d100010468",
    }),
    single("license", "License", "Licenses", {
      path: "license_ref",
      format: "url",
      example: "https://spdx.org/licenses/CC-BY-4.0.html",
    }),
  ],
};

const DOCUMENTATION: MetaList = {
  path: "metadata",
  label: "Metadata record",
  plural: "Metadata records",
  card: [
    {
      path: "description",
      label: "Metadata description",
      kind: "area",
      full: true,
    },
    single("metadata_standard_id", "Metadata standard", "Metadata standards", {
      example: "https://www.dublincore.org",
    }),
  ],
};

export const META_SECTIONS: MetaSection[] = [
  {
    id: "dmp",
    title: "DMP information",
    description: "General information about the plan",
    icon: "i-lucide-file-text",
    items: [
      { path: "dmp.title", label: "Title", required: true, full: true },
      {
        path: "dmp.description",
        label: "Description",
        kind: "area",
        full: true,
      },
      {
        path: "dmp.language",
        label: "Language",
        kind: "select",
        options: LANGUAGES,
        search: true,
        strict: true,
        more: true,
      },
      {
        path: "dmp.ethical_issues_exist",
        label: "Ethical issues",
        more: true,
        kind: "select",
        options: YES_NO,
        strict: true,
      },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    description: "The person to contact about the plan",
    icon: "i-lucide-mail",
    items: [
      { path: "dmp.contact.name", label: "Name", required: true },
      {
        path: "dmp.contact.mbox",
        label: "Email",
        format: "email",
        required: true,
        example: "name@example.edu",
      },
      single(
        "dmp.contact.contact_id",
        "ID (ORCID or email)",
        "IDs (ORCID or email)",
        { format: "orcid-or-email", required: true, example: ORCID },
      ),
      affiliations("dmp.contact.affiliation", true),
    ],
  },
  {
    id: "contributors",
    title: "Contributors",
    description: "The people who work on the project",
    optional: true,
    icon: "i-lucide-users",
    list: {
      path: "dmp.contributor",
      label: "Contributor",
      plural: "Contributors",
      titlePath: "name",
      card: [
        { path: "name", label: "Name", full: true },
        {
          path: "role",
          label: "Roles",
          kind: "select",
          multiple: true,
          options: CREDIT_ROLES,
          full: true,
        },
        single("contributor_id", "ID (ORCID)", "IDs (ORCID)", {
          example: ORCID,
        }),
        affiliations("affiliation"),
      ],
    },
  },
  {
    id: "project",
    title: "Project and funding",
    description: "The project the plan is for, and who funds it",
    optional: true,
    icon: "i-lucide-landmark",
    list: {
      path: "dmp.project",
      label: "Project",
      plural: "Projects",
      titlePath: "title",
      card: [
        { path: "title", label: "Title", full: true },
        FUNDERS,
        {
          path: "description",
          label: "Abstract",
          kind: "area",
          more: true,
          full: true,
        },
        { path: "start", label: "Start date", kind: "date", more: true },
        { path: "end", label: "End date", kind: "date", more: true },
      ],
    },
  },
  {
    // The standard says "dataset", but not all of them are data.
    id: "datasets",
    title: "Research outputs",
    description: "The data, software and other outputs the plan describes",
    icon: "i-lucide-database",
    list: {
      path: "dmp.dataset",
      label: "Research output",
      plural: "Research outputs",
      titlePath: "title",
      card: [
        { path: "title", label: "Title", required: true, full: true },
        {
          path: "type",
          label: "Type",
          kind: "select",
          required: true,
          full: true,
          // Lowercase, as the extraction writes them; the page shows them capitalized.
          options: [
            "dataset",
            "software",
            "text",
            "image",
            "audiovisual",
            "model",
            "other",
          ],
        },
        {
          path: "description",
          label: "Description",
          kind: "area",
          full: true,
        },
        {
          path: "personal_data",
          label: "Personal data",
          kind: "select",
          options: YES_NO,
          strict: true,
        },
        {
          path: "sensitive_data",
          label: "Sensitive data",
          kind: "select",
          options: YES_NO,
          strict: true,
        },
        DISTRIBUTIONS,
        DOCUMENTATION,
        {
          path: "dataset_id.identifier",
          label: "Research output ID (DOI)",
          more: true,
          full: true,
          example: "https://doi.org/10.5281/zenodo.1234567",
        },
        // CDL's list has no creators on a dataset.
        {
          path: "creator",
          label: "Creator",
          plural: "Creators",
          more: true,
          row: [
            { path: "name", label: "Creator" },
            { path: "affiliation.0.name", label: "Creator affiliation" },
            {
              path: "creator_id.0.identifier",
              label: "Creator ID (ORCID)",
              example: ORCID,
            },
          ],
        },
      ],
    },
  },
  {
    id: "other",
    title: "Other information",
    description: "Funding numbers, research domain, and related resources",
    optional: true,
    icon: "i-lucide-ellipsis",
    items: [
      single(
        "funding_opportunity",
        "Funding opportunity number",
        "Funding opportunity numbers",
        { path: "opportunity_identifier.identifier", more: true },
      ),
      single(
        "funding_project",
        "Funder project number",
        "Funder project numbers",
        { path: "project_identifier.identifier", more: true },
      ),
      {
        path: "research_domain.name",
        label: "Research domain",
        more: true,
        full: true,
        example: "biology",
      },
      {
        path: "dmp.related_identifier",
        label: "Related identifier",
        plural: "Related identifiers",
        more: true,
        row: [
          {
            path: "identifier",
            label: "Related identifier",
            example: "https://doi.org/10.5281/zenodo.1234567",
          },
          { path: "relation_type", label: "Relation", example: "cites" },
          { path: "resource_type", label: "Resource type", example: "dataset" },
        ],
      },
      {
        path: "research_facility",
        label: "Research facility",
        plural: "Research facilities",
        more: true,
        row: [
          { path: "name", label: "Research facility" },
          { path: "type", label: "Facility type", example: "field_station" },
          {
            path: "research_facility_identifier.identifier",
            label: "Facility ID",
          },
        ],
      },
    ],
  },
];

/** Provided by the form to everything in it: whether every input is on the page at once. */
export const META_INPUTS_OPEN: InjectionKey<boolean> = Symbol("inputs open");

type Json = Record<string, unknown>;

// What a new entry looks like, with every key the extraction writes and nothing filled in. An entry
// the user adds then has the same shape as one that was found.
const ID = { identifier: null, type: null };
const AFFILIATION = { name: null, affiliation_id: ID };

const BLANK = {
  dmp: {
    contact: {
      name: null,
      mbox: null,
      affiliation: [AFFILIATION],
      contact_id: [ID],
    },
    contributor: [
      {
        name: null,
        contributor_id: [ID],
        affiliation: [AFFILIATION],
        role: [],
      },
    ],
    dataset: [
      {
        title: null,
        type: null,
        description: null,
        dataset_id: ID,
        personal_data: null,
        sensitive_data: null,
        issued: null,
        metadata: [
          { description: null, language: null, metadata_standard_id: [ID] },
        ],
        distribution: [
          {
            title: null,
            byte_size: null,
            issued: null,
            data_access: null,
            license: [{ license_ref: null, start_date: null }],
            host: { title: null, url: null, host_id: [ID] },
          },
        ],
        creator: [{ name: null, affiliation: [AFFILIATION], creator_id: [ID] }],
      },
    ],
    related_identifier: [{ ...ID, relation_type: null, resource_type: null }],
    project: [
      {
        title: null,
        description: null,
        project_id: [ID],
        start: null,
        end: null,
        funding: [
          { name: null, funding_status: null, funder_id: ID, grant_id: [ID] },
        ],
      },
    ],
  },
  research_domain: { name: null, research_domain_identifier: ID },
  research_facility: [
    { name: null, type: null, research_facility_identifier: ID },
  ],
  funding_opportunity: [
    { project_id: ID, funder_id: ID, opportunity_identifier: ID },
  ],
  funding_project: [{ project_id: ID, funder_id: ID, project_identifier: ID }],
};

/** An empty entry for this place in the JSON. */
export const metaNew = (path: string) =>
  JSON.parse(
    JSON.stringify(metaGet(BLANK, path.replace(/\.\d+(?=\.|$)/g, ".0")) ?? {}),
  ) as object;

const isIndex = (key: string | undefined) => /^\d+$/.test(key ?? "");

export const isMetaList = (item: MetaField | MetaList): item is MetaList =>
  "plural" in item;

export const metaBlank = (value: unknown) =>
  value == null ? "" : String(value);

/** Whether there is anything in a value, however deep. The type of an identifier doesn't count. */
export function metaFilled(value: unknown): boolean {
  if (value && typeof value === "object") {
    return Object.entries(value).some(
      ([key, item]) =>
        !(key === "type" && "identifier" in value) && metaFilled(item),
    );
  }

  return !!metaBlank(value).trim();
}

/** Paths are written with dots. An empty part adds nothing. */
export const metaPath = (...parts: (string | number)[]) =>
  parts.filter((part) => part !== "").join(".");

/** One step down a path. The extraction may write a single entry where the standard has a list. */
function step(node: unknown, key: string): unknown {
  if (key === "0" && !Array.isArray(node)) return node;

  return node && typeof node === "object" ? (node as Json)[key] : undefined;
}

export const metaGet = (rda: object, path: string): unknown =>
  path.split(".").reduce<unknown>(step, rda);

/** Writes a value, adding the objects and lists on the way to it. */
export function metaSet(rda: object, path: string, value: unknown) {
  const keys = path.split(".");
  const last = keys.pop()!;
  let node = rda as Json;

  keys.forEach((key, i) => {
    const child = node[key];

    if (isIndex(keys[i + 1] ?? last)) {
      if (!Array.isArray(child)) node[key] = child == null ? [] : [child];
    } else if (child == null || typeof child !== "object") {
      node[key] = metaNew(keys.slice(0, i + 1).join("."));
    }

    node = node[key] as Json;
  });

  node[last] = value;

  // The standard wants to know what kind of identifier it is.
  if (last === "identifier") {
    node.type = value == null ? null : identifierType(String(value));
  }
}

const isOrcid = (value: string) =>
  /(^|\/)\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(value.trim());

const isEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const isUrl = (value: string) =>
  /^https?:\/\/[^\s/]+\.\S+$/i.test(value.trim());

function identifierType(value: string) {
  if (isOrcid(value)) return "orcid";
  if (/\bror\.org\//i.test(value)) return "ror";
  if (/\b10\.\d{4,}\/|\bdoi\.org\//i.test(value)) return "doi";
  if (/^https?:\/\//i.test(value)) return "url";

  return "other";
}

/** The entries of a list as they are in the JSON. */
export function metaEntries(rda: object, path: string) {
  const value = metaGet(rda, path);

  if (value == null) return [];

  return (Array.isArray(value) ? value : [value]) as object[];
}

/** How many entries a form shows: with none in the JSON, an empty one to fill in. */
export const metaCount = (rda: object, path: string) =>
  Math.max(metaEntries(rda, path).length, 1);

/** "Affiliation" reads as "affiliation" in a sentence, but "ID (ORCID)" stays as it is. */
export const metaNoun = (label: string) =>
  label.replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase());

export const metaOptions = (field: MetaField) =>
  (field.options ?? []).map((option) =>
    typeof option === "string"
      ? {
          label: option.charAt(0).toUpperCase() + option.slice(1),
          value: option,
        }
      : option,
  );

/** The chosen options of a select with more than one. */
export const metaChoices = (value: unknown) =>
  (Array.isArray(value) ? value : [value])
    .map(metaBlank)
    .filter((choice) => choice.trim());

/** A value as text to read: the label of an option, "2 GB", "June 30, 2029". */
export function metaText(field: MetaField, value: unknown) {
  const text = metaBlank(value);

  if (field.kind === "select") {
    const options = metaOptions(field);

    return metaChoices(value)
      .map(
        (choice) =>
          options.find((option) => option.value === choice)?.label ?? choice,
      )
      .join(", ");
  }

  if (field.kind === "size") return formatBytes(value);

  if (field.kind === "date" && isDay(text)) {
    return new Date(`${text.slice(0, 10)}T00:00:00Z`).toLocaleDateString(
      "en-US",
      { dateStyle: "long", timeZone: "UTC" },
    );
  }

  return text;
}

/** Whether it is a day that exists, as "2029-06-30". A time after it is fine. */
function isDay(text: string) {
  const day = /^(\d{4}-\d{2}-\d{2})($|[T ])/.exec(text)?.[1];
  const date = new Date(`${day}T00:00:00Z`);

  // February 30 would turn into March 2.
  return (
    !!day && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day)
  );
}

/** What is wrong with a value, going by the RDA standard. Nothing, when it is fine or empty. */
export function metaError(field: MetaField, value: unknown) {
  const text = metaBlank(value).trim();

  if (!metaFilled(value)) {
    return field.required ? `${field.label} is required.` : undefined;
  }

  if (field.format === "email" && !isEmail(text)) {
    return "Enter an email address, such as name@example.edu.";
  }

  if (field.format === "url" && !isUrl(text)) {
    return `Enter a web address, such as ${field.example}`;
  }

  if (field.format === "orcid-or-email" && !isOrcid(text) && !isEmail(text)) {
    return "Enter an ORCID or an email address.";
  }

  if (field.kind === "date" && !isDay(text)) {
    return "Enter a full date as YYYY-MM-DD, such as 2027-01-31.";
  }

  if (field.kind === "size" && !/^\d+$/.test(text)) {
    return "Enter a number and a unit, such as 500 MB.";
  }

  if (
    field.strict &&
    !metaOptions(field).some((option) => option.value === text)
  ) {
    return "Choose one from the list.";
  }

  return undefined;
}

export interface MetaRow {
  path: string;
  label: string;
  /** One text per entry. */
  texts: string[];
  /** What is missing or wrong. */
  errors: string[];
  /** Which of several entries the value belongs to, e.g. "distribution 2". */
  part?: string;
}

/** The values of an entry to read, empty ones included. `more` adds the less important ones. */
export function metaRows(
  rda: object,
  items: (MetaField | MetaList)[],
  prefix: string,
  more: boolean,
): MetaRow[] {
  return items
    .filter((item) => more || !item.more)
    .flatMap((item): MetaRow[] => {
      const path = metaPath(prefix, item.path);

      if (!isMetaList(item)) {
        const value = metaGet(rda, path);
        const text = metaText(item, value);
        const error = metaError(item, value);

        return [
          {
            path,
            label: item.label,
            texts: text.trim() ? [text] : [],
            errors: error ? [error] : [],
          },
        ];
      }

      const count = metaCount(rda, path);

      if (item.row) {
        const { row } = item;

        const texts = Array.from({ length: count }, (_, i) =>
          row
            .map((field) =>
              metaText(field, metaGet(rda, metaPath(path, i, field.path))),
            )
            .filter((text) => text.trim())
            .join(" · "),
        ).filter(Boolean);

        // Of a list, only the first entry has to be filled in.
        const errors = Array.from({ length: count }, (_, i) =>
          row.map((field) =>
            metaError(
              { ...field, required: field.required && !i },
              metaGet(rda, metaPath(path, i, field.path)),
            ),
          ),
        )
          .flat()
          .filter((error) => error !== undefined);

        return [
          {
            path,
            label: texts.length > 1 ? item.plural : item.label,
            texts,
            errors: [...new Set(errors)],
          },
        ];
      }

      return Array.from({ length: count }).flatMap((_, i) =>
        metaRows(rda, item.card ?? [], metaPath(path, i), more).map((found) =>
          count > 1
            ? { ...found, part: `${metaNoun(item.label)} ${i + 1}` }
            : found,
        ),
      );
    });
}

/** Drops the entries that were added but never filled in. The first one of a list stays. */
export function metaTidy(
  rda: object,
  items: (MetaField | MetaList)[],
  prefix: string,
) {
  items.filter(isMetaList).forEach((list) => {
    const path = metaPath(prefix, list.path);
    const entries = metaEntries(rda, path);

    if (entries.length > 1) {
      const filled = entries.filter(metaFilled);

      metaSet(rda, path, filled.length ? filled : entries.slice(0, 1));
    }

    metaEntries(rda, path).forEach((_, i) =>
      metaTidy(rda, list.card ?? [], metaPath(path, i)),
    );
  });
}

export interface MetaGap {
  /** Where the value is, which is also the id of its input. */
  path: string;
  label: string;
  section: MetaSection;
}

/** What to call an entry: its title, or "Research output 2" while it has none. */
export const metaTitle = (
  rda: object,
  list: NonNullable<MetaSection["list"]>,
  i: number,
) =>
  metaBlank(metaGet(rda, metaPath(list.path, i, list.titlePath))).trim() ||
  `${list.label} ${i + 1}`;

/** The required fields that are still empty, in the order of the page. */
export function metaGaps(rda: object): MetaGap[] {
  const gaps = (
    items: (MetaField | MetaList)[],
    prefix: string,
    title: string,
    section: MetaSection,
  ) =>
    items.flatMap((item) => {
      // Of a list, only the first entry has to be filled in.
      const field = isMetaList(item) ? item.row?.[0] : item;

      if (!field?.required) return [];

      const path = isMetaList(item)
        ? metaPath(prefix, item.path, 0, field.path)
        : metaPath(prefix, item.path);

      return metaFilled(metaGet(rda, path))
        ? []
        : [{ path, label: `${title}, ${field.label}`, section }];
    });

  return META_SECTIONS.flatMap((section) => {
    const { list } = section;

    if (!list) return gaps(section.items ?? [], "", section.title, section);

    return metaEntries(rda, list.path).flatMap((entry, i) =>
      metaFilled(entry)
        ? gaps(
            list.card,
            metaPath(list.path, i),
            metaTitle(rda, list, i),
            section,
          )
        : [],
    );
  });
}

const SIZE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB"];

/** 2000000000 → "2 GB". Never rounded, so opening a plan doesn't change it. */
export function formatBytes(value: unknown) {
  const bytes = Number(value);

  if (metaBlank(value) === "" || !Number.isFinite(bytes)) {
    return metaBlank(value);
  }

  let unit = 0;
  let size = bytes;

  while (size >= 1000 && unit < SIZE_UNITS.length - 1) {
    unit += 1;
    size = bytes / 1000 ** unit;
  }

  return `${size} ${SIZE_UNITS[unit]}`;
}

/** "2 GB" → 2000000000, or null when it isn't a size. */
export function parseBytes(text: string) {
  const match = /^([\d,]*\.?\d+)\s*([kmgtp]?b)?$/i.exec(text.trim());

  if (!match) return null;

  const unit = SIZE_UNITS.indexOf((match[2] ?? "B").toUpperCase());

  return Math.round(Number(match[1]!.replaceAll(",", "")) * 1000 ** unit);
}

/** The extraction sometimes writes the text "null" where it means no value. */
export function normalizeRdaNulls<T>(value: T): T {
  if (value === "null") return null as T;

  if (Array.isArray(value)) return value.map(normalizeRdaNulls) as T;

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        normalizeRdaNulls(item),
      ]),
    ) as T;
  }

  return value;
}

/** The samples name nobody; for the demo, give each dataset a placeholder creator. */
export function fillDemoCreators(rda: RdaDocument) {
  (rda.dmp.dataset ?? []).forEach((dataset) => {
    if ((dataset.creator ?? []).some((p) => metaBlank(p.name).trim())) return;

    dataset.creator = [
      {
        name: "Jane Doe",
        affiliation: [{ name: "CALMI2" }],
        creator_id: { identifier: "0000-0002-1825-0097", type: "orcid" },
      },
    ];
  });
}
