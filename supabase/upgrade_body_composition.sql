-- Apply once after schema.sql, including on existing installations, before deploying
-- the body composition UI. Existing measurements and ownership policies are preserved.
begin;
alter table public.body_measurements
  alter column weight_kg type numeric(5,2),
  add column bmi numeric(5,2) check (bmi > 0 and bmi < 999),
  add column body_fat_pct numeric(5,2) check (body_fat_pct between 0 and 100),
  add column muscle_mass_kg numeric(5,2) check (muscle_mass_kg >= 0 and muscle_mass_kg < 999),
  add column body_water_pct numeric(5,2) check (body_water_pct between 0 and 100),
  add column visceral_fat numeric(5,2) check (visceral_fat >= 0 and visceral_fat < 999),
  add column bone_mass_kg numeric(5,2) check (bone_mass_kg >= 0 and bone_mass_kg < 999),
  add column bmr_kcal numeric(7,2) check (bmr_kcal > 0 and bmr_kcal < 100000),
  add column protein_pct numeric(5,2) check (protein_pct between 0 and 100),
  add column subcutaneous_fat_pct numeric(5,2) check (subcutaneous_fat_pct between 0 and 100),
  add column fat_level numeric(5,2) check (fat_level >= 0 and fat_level < 999),
  add column body_type text check (body_type in (
    'Edematous obese', 'Muscular overweight', 'Overweight muscular',
    'Lack of exercise', 'Standard', 'Standard muscular',
    'Lean', 'Lean muscular', 'Muscular'
  ));
alter table public.body_measurements
  drop constraint body_measurements_check,
  add constraint body_measurements_check check (
    num_nonnulls(weight_kg, waist_cm, chest_cm, thigh_cm, forearm_cm, upper_arm_cm,
      bmi, body_fat_pct, muscle_mass_kg, body_water_pct, visceral_fat, bone_mass_kg,
      bmr_kcal, protein_pct, subcutaneous_fat_pct, fat_level, body_type) > 0
  );
commit;
