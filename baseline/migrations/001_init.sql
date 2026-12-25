create table profiles (
  owner text primary key,
  unit text not null default 'lb',
  calorie_goal integer not null default 2400,
  protein_goal integer not null default 160,
  carb_goal integer not null default 250,
  fat_goal integer not null default 70,
  sample_data boolean not null default false,
  created_at timestamptz not null default now()
);

create table exercises (
  id text primary key,
  name text not null,
  muscle text not null,
  equipment text not null,
  cue text not null
);

create table foods (
  id text primary key,
  source text not null,
  name text not null,
  brand text not null default '',
  kcal_100 double precision not null,
  protein_100 double precision not null,
  carb_100 double precision not null,
  fat_100 double precision not null
);

create table workout_sessions (
  id text primary key,
  owner text not null,
  performed_on date not null,
  title text not null default 'Workout',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table workout_sets (
  id text primary key,
  session_id text not null references workout_sessions (id),
  owner text not null,
  exercise_id text not null references exercises (id),
  set_index integer not null,
  reps integer not null,
  weight_kg double precision not null,
  created_at timestamptz not null default now()
);

create table food_logs (
  id text primary key,
  owner text not null,
  eaten_on date not null,
  food_id text not null references foods (id),
  grams double precision not null,
  created_at timestamptz not null default now()
);

create table body_weights (
  owner text not null,
  weighed_on date not null,
  weight_kg double precision not null,
  primary key (owner, weighed_on)
);

create table usage_events (
  id text primary key,
  owner text not null,
  kind text not null,
  created_at timestamptz not null default now()
);

create index workout_sessions_owner_day on workout_sessions (owner, performed_on);
create index workout_sets_owner on workout_sets (owner);
create index workout_sets_session on workout_sets (session_id);
create index food_logs_owner_day on food_logs (owner, eaten_on);
create index usage_events_owner_kind on usage_events (owner, kind, created_at);

insert into exercises (id, name, muscle, equipment, cue) values
  ('back-squat', 'Back squat', 'Quads', 'Barbell', 'Sit between the hips and keep the knees tracking over the toes.'),
  ('front-squat', 'Front squat', 'Quads', 'Barbell', 'Keep the elbows high so the bar stays on the front of the shoulders.'),
  ('leg-press', 'Leg press', 'Quads', 'Machine', 'Lower until the knees bend without the hips rolling off the pad.'),
  ('walking-lunge', 'Walking lunge', 'Quads', 'Dumbbell', 'Take a long step and keep the front heel planted.'),
  ('romanian-deadlift', 'Romanian deadlift', 'Hamstrings', 'Barbell', 'Push the hips back and keep the bar close to the legs.'),
  ('leg-curl', 'Lying leg curl', 'Hamstrings', 'Machine', 'Curl without lifting the hips off the pad.'),
  ('hip-thrust', 'Hip thrust', 'Glutes', 'Barbell', 'Finish with the ribs down and the hips fully extended.'),
  ('glute-bridge', 'Glute bridge', 'Glutes', 'Bodyweight', 'Drive through the heels and pause at the top.'),
  ('calf-raise', 'Standing calf raise', 'Calves', 'Machine', 'Pause at the top and lower through a full stretch.'),
  ('bench-press', 'Bench press', 'Chest', 'Barbell', 'Lower the bar to the mid chest and press without bouncing.'),
  ('incline-db-press', 'Incline dumbbell press', 'Chest', 'Dumbbell', 'Keep the shoulder blades set and press up and slightly in.'),
  ('push-up', 'Push-up', 'Chest', 'Bodyweight', 'Keep a straight line from head to heels and lower the chest as one piece.'),
  ('cable-fly', 'Cable fly', 'Chest', 'Cable', 'Use a slight elbow bend and bring the hands together in front of the chest.'),
  ('overhead-press', 'Overhead press', 'Shoulders', 'Barbell', 'Brace the trunk and press the bar in a straight path over the shoulders.'),
  ('lateral-raise', 'Lateral raise', 'Shoulders', 'Dumbbell', 'Raise to about shoulder height with a soft elbow.'),
  ('rear-delt-fly', 'Rear delt fly', 'Shoulders', 'Dumbbell', 'Hinge forward and raise the arms out without shrugging.'),
  ('pull-up', 'Pull-up', 'Back', 'Bodyweight', 'Start from a dead hang and pull the chest toward the bar.'),
  ('lat-pulldown', 'Lat pulldown', 'Back', 'Cable', 'Pull the bar to the upper chest and keep the ribs down.'),
  ('barbell-row', 'Barbell row', 'Back', 'Barbell', 'Hinge, brace, and row the bar toward the lower ribs.'),
  ('seated-row', 'Seated cable row', 'Back', 'Cable', 'Pull the handle to the stomach without leaning way back.'),
  ('face-pull', 'Face pull', 'Back', 'Cable', 'Pull toward the face and rotate so the hands finish beside the ears.'),
  ('barbell-curl', 'Barbell curl', 'Biceps', 'Barbell', 'Keep the elbows still and curl without swinging.'),
  ('hammer-curl', 'Hammer curl', 'Biceps', 'Dumbbell', 'Keep the palms facing each other and the upper arms quiet.'),
  ('tricep-pushdown', 'Tricep pushdown', 'Triceps', 'Cable', 'Pin the elbows and extend until the arms are straight.'),
  ('skull-crusher', 'Skull crusher', 'Triceps', 'Barbell', 'Lower the bar toward the forehead by bending only at the elbows.'),
  ('plank', 'Plank', 'Core', 'Bodyweight', 'Hold a straight line and keep the ribs from flaring.'),
  ('hanging-knee-raise', 'Hanging knee raise', 'Core', 'Bodyweight', 'Lift the knees without swinging the body.'),
  ('deadlift', 'Conventional deadlift', 'Back', 'Barbell', 'Push the floor away and keep the bar close as you stand.'),
  ('goblet-squat', 'Goblet squat', 'Quads', 'Dumbbell', 'Hold the weight at the chest and squat between the knees.'),
  ('farmer-carry', 'Farmer carry', 'Back', 'Dumbbell', 'Walk tall with the weights at your sides and short, steady steps.');

insert into foods (id, source, name, brand, kcal_100, protein_100, carb_100, fat_100) values
  ('sample-chicken-breast', 'sample', 'Chicken breast, cooked', '', 165, 31, 0, 3.6),
  ('sample-white-rice', 'sample', 'White rice, cooked', '', 130, 2.7, 28, 0.3),
  ('sample-brown-rice', 'sample', 'Brown rice, cooked', '', 123, 2.7, 26, 1),
  ('sample-egg', 'sample', 'Egg, whole, cooked', '', 155, 13, 1.1, 11),
  ('sample-egg-white', 'sample', 'Egg white, cooked', '', 52, 11, 0.7, 0.2),
  ('sample-oats', 'sample', 'Oats, dry', '', 389, 16.9, 66, 6.9),
  ('sample-greek-yogurt', 'sample', 'Greek yogurt, nonfat', '', 59, 10, 3.6, 0.4),
  ('sample-banana', 'sample', 'Banana', '', 89, 1.1, 23, 0.3),
  ('sample-apple', 'sample', 'Apple', '', 52, 0.3, 14, 0.2),
  ('sample-salmon', 'sample', 'Salmon, cooked', '', 208, 20, 0, 13),
  ('sample-ground-beef', 'sample', 'Ground beef, 90% lean, cooked', '', 217, 26, 0, 12),
  ('sample-tofu', 'sample', 'Tofu, firm', '', 144, 17, 3, 9),
  ('sample-black-beans', 'sample', 'Black beans, cooked', '', 132, 8.9, 24, 0.5),
  ('sample-broccoli', 'sample', 'Broccoli, cooked', '', 35, 2.4, 7.2, 0.4),
  ('sample-spinach', 'sample', 'Spinach, raw', '', 23, 2.9, 3.6, 0.4),
  ('sample-sweet-potato', 'sample', 'Sweet potato, baked', '', 90, 2, 21, 0.2),
  ('sample-potato', 'sample', 'Potato, baked', '', 93, 2.5, 21, 0.1),
  ('sample-olive-oil', 'sample', 'Olive oil', '', 884, 0, 0, 100),
  ('sample-peanut-butter', 'sample', 'Peanut butter', '', 588, 25, 20, 50),
  ('sample-almonds', 'sample', 'Almonds', '', 579, 21, 22, 50),
  ('sample-whey', 'sample', 'Whey protein powder', '', 400, 80, 8, 6),
  ('sample-milk', 'sample', 'Milk, 2%', '', 50, 3.3, 4.8, 2),
  ('sample-bread', 'sample', 'Whole wheat bread', '', 247, 13, 41, 3.4),
  ('sample-pasta', 'sample', 'Pasta, cooked', '', 158, 5.8, 31, 0.9),
  ('sample-avocado', 'sample', 'Avocado', '', 160, 2, 8.5, 15),
  ('sample-cottage-cheese', 'sample', 'Cottage cheese, low fat', '', 72, 12, 2.7, 1),
  ('sample-tuna', 'sample', 'Tuna, canned in water', '', 86, 19, 0, 1),
  ('sample-turkey', 'sample', 'Turkey breast, cooked', '', 135, 30, 0, 1);
