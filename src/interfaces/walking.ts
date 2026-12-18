export type WalkingPoint = [longitude: number, latitude: number];

export interface WalkingSegmentInput {
  from_stop_id: string;
  to_stop_id: string;
  time: number;
  geometry: WalkingPoint[];
  is_active: boolean;
}

export interface WalkingSegment extends WalkingSegmentInput {
  id: string;
  price: 0;
}
