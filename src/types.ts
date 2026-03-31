export interface Room {
  id: string;
  name: string;
  sqFt: number;
}

export interface SplitOption {
  id: string;
  name: string;
  description: string;
  costs: Record<string, number>;
}
