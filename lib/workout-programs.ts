export interface WorkoutProgram {
  name: string;
  sets: number;
}

export const WORKOUT_PROGRAMS: Record<string, WorkoutProgram[]> = {
  "Push S": [
    { name: "Incline Barbell Bench Press (60° eğimli, close-grip)", sets: 2 },
    { name: "Flat Barbell Bench Press", sets: 2 },
    { name: "Landmine Press", sets: 2 },
    { name: "Flat Dumbbell Press / Machine Decline Press", sets: 2 },
    { name: "Machine Chest Fly", sets: 2 },
    { name: "Lateral Raise (Dumbbell veya Cable)", sets: 2 },
    { name: "Triceps Pushdown", sets: 2 },
    { name: "Triceps Skull Crusher (Opsiyonel)", sets: 2 },
  ],
  "Pull S": [
    { name: "Barbell Curl", sets: 2 },
    { name: "Lat Pulldown (Neutral Grip)", sets: 2 },
    { name: "Low Row (Cable veya Machine)", sets: 2 },
    { name: "Close-Grip Cable Row", sets: 2 },
    { name: "Preacher Curl (Dumbbell veya Machine)", sets: 2 },
  ],
  "Legs S": [
    { name: "Leg Extension", sets: 2 },
    { name: "Zercher Squat", sets: 2 },
  ],
  "Legs D": [
    { name: "Deadlift (1x1)", sets: 1 },
    { name: "Deadlift (1x3)", sets: 1 },
  ],
  "Push V": [
    { name: "15° Incline Smith Machine Bench Press + Dumbbell Fly + Press (all failure)", sets: 6 },
    { name: "Cable Cross Over - Fly - Geniş Grip Şınav (failure)", sets: 3 },
    { name: "Shoulder Press (170lb sabit)", sets: 3 },
    { name: "Dumbbell Lateral Raise (8kg) → Behind Neck Press (30kg) / Lateral v2 / Machine Front Raise", sets: 5 },
    { name: "Dar-Geniş Triceps Pushdown", sets: 3 },
  ],
  "Pull V": [
    { name: "Neutral Grip Lat Pulldown + Reverse Grip Barbell Row (süper set)", sets: 5 },
    { name: "Wide Grip Üstten-Alttan Tutuş Row Machine", sets: 3 },
    { name: "Low Row", sets: 3 },
    { name: "Pull Over COMBO", sets: 3 },
    { name: "Biceps Curl + Hammer Curl (süper set)", sets: 3 },
    { name: "Barbell Curl + Reverse Curl", sets: 3 },
  ],
};
