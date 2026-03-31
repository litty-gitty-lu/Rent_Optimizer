export interface Room {
   id: String;
  name: String;
  sqFt: number;
  cap?: number;
}

export interface SplitOption {
  id: string;
  name: string;
  description: string;
  costs: Record<string, number>;
}

