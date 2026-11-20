export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  /** Optional target date "YYYY-MM-DD". */
  deadline: string;
}
