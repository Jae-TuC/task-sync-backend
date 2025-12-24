export const TaskStatusEnum = {
  BACK_LOG: "BACK_LOG",
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  IN_PREVIEW: "IN_PREVIEW",
  DONE: "DONE",
} as const;

export const TaskPriorityEnum = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",

  HIGH: "HIGH",
} as const;

export type TaskStatusEnumType = keyof typeof TaskStatusEnum;
export type TaskPriorityenumType = keyof typeof TaskPriorityEnum;