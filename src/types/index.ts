import { Vector3 } from 'three';

export type RoadType = 'highway' | 'arterial' | 'collector' | 'street' | 'pedestrian';

export interface RoadConfig {
  type: RoadType;
  name: string;
  width: number;
  color: string;
  laneCount: number;
  maxSlope: number;
  description: string;
}

export interface RoadSegment {
  id: string;
  type: RoadType;
  start: Vector3;
  end: Vector3;
  controlPoints?: Vector3[];
  width: number;
  createdAt: number;
}

export interface Point2D {
  x: number;
  z: number;
}

export type ToolMode = 'select' | 'draw' | 'erase' | 'move';

export interface CameraState {
  position: Vector3;
  target: Vector3;
  zoom: number;
}

export const ROAD_CONFIGS: Record<RoadType, RoadConfig> = {
  highway: {
    type: 'highway',
    name: 'Highway',
    width: 4,
    color: '#ef4444',
    laneCount: 4,
    maxSlope: 0.15,
    description: 'High-speed arterial road with 4 lanes'
  },
  arterial: {
    type: 'arterial',
    name: 'Arterial Road',
    width: 2.5,
    color: '#f59e0b',
    laneCount: 2,
    maxSlope: 0.12,
    description: 'Main traffic artery connecting districts'
  },
  collector: {
    type: 'collector',
    name: 'Collector Road',
    width: 1.8,
    color: '#06b6d4',
    laneCount: 2,
    maxSlope: 0.15,
    description: 'Collects traffic from local streets'
  },
  street: {
    type: 'street',
    name: 'Local Street',
    width: 1.2,
    color: '#9ca3af',
    laneCount: 1,
    maxSlope: 0.2,
    description: 'Residential and local access street'
  },
  pedestrian: {
    type: 'pedestrian',
    name: 'Pedestrian Path',
    width: 0.6,
    color: '#22c55e',
    laneCount: 0,
    maxSlope: 0.25,
    description: 'Walking and cycling path'
  }
};
