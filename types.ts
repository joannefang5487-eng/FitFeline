export type CatVariant = 'tabby-orange' | 'white-odd-eye' | 'ragdoll' | 'calico';
export type CatAccessory = 'none' | 'glasses' | 'scarf' | 'hoodie';

export interface CatConfig {
  name: string;
  variant: CatVariant;
  accessory: CatAccessory;
  accessoryColor: string;
}

export interface FoodAnalysis {
  foodName: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  description: string;
}

export interface MealEntry extends FoodAnalysis {
  id: string;
  timestamp: number; // Storing as timestamp for easier serialization if needed
}

export interface WeightEntry {
  date: string;
  weight: number;
}

export interface WorkoutVideo {
  id: string;
  title: string;
  duration: string;
  url: string;
  thumbnail: string;
  date: string;
}

export interface Friend {
  id: string;
  name: string;
  avatarColor: string;
  caloriesConsumed: number;
  caloriesBurned: number;
  rank: number;
}
