// GENERERT FIL – ikke rediger for hånd.
// Regenereres etter hver migrasjon med Supabase MCP `generate_typescript_types`
// (eller `supabase gen types typescript` når CLI tas i bruk).
// Importeres KUN av datalaget (src/lib/data/ og src/lib/supabase/) – aldri av komponenter.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      cooking_session_steps: {
        Row: {
          done_at: string
          session_id: string
          step_id: string
          user_id: string
        }
        Insert: {
          done_at?: string
          session_id: string
          step_id: string
          user_id?: string
        }
        Update: {
          done_at?: string
          session_id?: string
          step_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cooking_session_steps_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "cooking_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cooking_session_steps_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "dinner_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      cooking_sessions: {
        Row: {
          created_at: string
          dinner_id: string
          ended_at: string | null
          id: string
          paused_at: string | null
          paused_seconds: number
          started_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          dinner_id: string
          ended_at?: string | null
          id?: string
          paused_at?: string | null
          paused_seconds?: number
          started_at?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          dinner_id?: string
          ended_at?: string | null
          id?: string
          paused_at?: string | null
          paused_seconds?: number
          started_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cooking_sessions_dinner_id_fkey"
            columns: ["dinner_id"]
            isOneToOne: false
            referencedRelation: "dinners"
            referencedColumns: ["id"]
          },
        ]
      }
      dinner_ingredients: {
        Row: {
          amount: number | null
          created_at: string
          dinner_id: string
          food_item_id: string | null
          id: string
          label: string
          oda_product_id: string | null
          position: number
          unit: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount?: number | null
          created_at?: string
          dinner_id: string
          food_item_id?: string | null
          id?: string
          label: string
          oda_product_id?: string | null
          position?: number
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          dinner_id?: string
          food_item_id?: string | null
          id?: string
          label?: string
          oda_product_id?: string | null
          position?: number
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dinner_ingredients_dinner_id_fkey"
            columns: ["dinner_id"]
            isOneToOne: false
            referencedRelation: "dinners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dinner_ingredients_food_item_id_fkey"
            columns: ["food_item_id"]
            isOneToOne: false
            referencedRelation: "food_items"
            referencedColumns: ["id"]
          },
        ]
      }
      dinner_plans: {
        Row: {
          created_at: string
          dinner_id: string
          id: string
          planned_on: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          dinner_id: string
          id?: string
          planned_on: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          dinner_id?: string
          id?: string
          planned_on?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dinner_plans_dinner_id_fkey"
            columns: ["dinner_id"]
            isOneToOne: false
            referencedRelation: "dinners"
            referencedColumns: ["id"]
          },
        ]
      }
      dinner_steps: {
        Row: {
          body: string
          created_at: string
          dinner_id: string
          id: string
          position: number
          updated_at: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          dinner_id: string
          id?: string
          position?: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          body?: string
          created_at?: string
          dinner_id?: string
          id?: string
          position?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dinner_steps_dinner_id_fkey"
            columns: ["dinner_id"]
            isOneToOne: false
            referencedRelation: "dinners"
            referencedColumns: ["id"]
          },
        ]
      }
      dinners: {
        Row: {
          archived_at: string | null
          cook_minutes: number | null
          created_at: string
          difficulty: string | null
          id: string
          instructions: string | null
          notes: string | null
          oda_recipe_id: string | null
          servings: number
          source_url: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          archived_at?: string | null
          cook_minutes?: number | null
          created_at?: string
          difficulty?: string | null
          id?: string
          instructions?: string | null
          notes?: string | null
          oda_recipe_id?: string | null
          servings: number
          source_url?: string | null
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          archived_at?: string | null
          cook_minutes?: number | null
          created_at?: string
          difficulty?: string | null
          id?: string
          instructions?: string | null
          notes?: string | null
          oda_recipe_id?: string | null
          servings?: number
          source_url?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      exercise_aliases: {
        Row: {
          created_at: string
          exercise_id: string
          id: string
          name: string
          source: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          exercise_id: string
          id?: string
          name: string
          source: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          exercise_id?: string
          id?: string
          name?: string
          source?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercise_aliases_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      exercise_muscles: {
        Row: {
          created_at: string
          exercise_id: string
          muscle: string
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          exercise_id: string
          muscle: string
          role?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          exercise_id?: string
          muscle?: string
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercise_muscles_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          archived_at: string | null
          bar_kg: number | null
          created_at: string
          equipment: string
          id: string
          increment_kg: number | null
          measure: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          archived_at?: string | null
          bar_kg?: number | null
          created_at?: string
          equipment: string
          id?: string
          increment_kg?: number | null
          measure: string
          name: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          archived_at?: string | null
          bar_kg?: number | null
          created_at?: string
          equipment?: string
          id?: string
          increment_kg?: number | null
          measure?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      food_items: {
        Row: {
          archived_at: string | null
          carbs_per_100g: number | null
          created_at: string
          fat_per_100g: number | null
          fiber_per_100g: number | null
          id: string
          kcal_per_100g: number
          name: string
          portions: Json
          protein_per_100g: number | null
          source_id: string
          updated_at: string
        }
        Insert: {
          archived_at?: string | null
          carbs_per_100g?: number | null
          created_at?: string
          fat_per_100g?: number | null
          fiber_per_100g?: number | null
          id?: string
          kcal_per_100g: number
          name: string
          portions?: Json
          protein_per_100g?: number | null
          source_id: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          carbs_per_100g?: number | null
          created_at?: string
          fat_per_100g?: number | null
          fiber_per_100g?: number | null
          id?: string
          kcal_per_100g?: number
          name?: string
          portions?: Json
          protein_per_100g?: number | null
          source_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      goal_entries: {
        Row: {
          created_at: string
          goal_id: string
          id: string
          logged_on: string
          note: string | null
          updated_at: string
          user_id: string
          value: number
        }
        Insert: {
          created_at?: string
          goal_id: string
          id?: string
          logged_on: string
          note?: string | null
          updated_at?: string
          user_id?: string
          value: number
        }
        Update: {
          created_at?: string
          goal_id?: string
          id?: string
          logged_on?: string
          note?: string | null
          updated_at?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "goal_entries_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          count_source: string | null
          created_at: string
          due_on: string | null
          id: string
          kind: string
          metric_key: string | null
          misogi_year: number | null
          motivation: string | null
          outcome: string | null
          reflection: string | null
          starts_on: string | null
          target_direction: string | null
          target_value: number | null
          title: string
          unit: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          count_source?: string | null
          created_at?: string
          due_on?: string | null
          id?: string
          kind: string
          metric_key?: string | null
          misogi_year?: number | null
          motivation?: string | null
          outcome?: string | null
          reflection?: string | null
          starts_on?: string | null
          target_direction?: string | null
          target_value?: number | null
          title: string
          unit?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          count_source?: string | null
          created_at?: string
          due_on?: string | null
          id?: string
          kind?: string
          metric_key?: string | null
          misogi_year?: number | null
          motivation?: string | null
          outcome?: string | null
          reflection?: string | null
          starts_on?: string | null
          target_direction?: string | null
          target_value?: number | null
          title?: string
          unit?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_metric_key_fkey"
            columns: ["metric_key"]
            isOneToOne: false
            referencedRelation: "metric_types"
            referencedColumns: ["key"]
          },
        ]
      }
      journal_entries: {
        Row: {
          body: string
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
          written_on: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          title: string
          updated_at?: string
          user_id?: string
          written_on: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
          written_on?: string
        }
        Relationships: []
      }
      metric_entries: {
        Row: {
          created_at: string
          id: string
          measured_on: string
          metric_key: string
          note: string | null
          updated_at: string
          user_id: string
          value: number
        }
        Insert: {
          created_at?: string
          id?: string
          measured_on: string
          metric_key: string
          note?: string | null
          updated_at?: string
          user_id?: string
          value: number
        }
        Update: {
          created_at?: string
          id?: string
          measured_on?: string
          metric_key?: string
          note?: string | null
          updated_at?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "metric_entries_metric_key_fkey"
            columns: ["metric_key"]
            isOneToOne: false
            referencedRelation: "metric_types"
            referencedColumns: ["key"]
          },
        ]
      }
      metric_types: {
        Row: {
          created_at: string
          key: string
          label: string
          unit: string
        }
        Insert: {
          created_at?: string
          key: string
          label: string
          unit: string
        }
        Update: {
          created_at?: string
          key?: string
          label?: string
          unit?: string
        }
        Relationships: []
      }
      oda_products: {
        Row: {
          archived_at: string | null
          brand: string | null
          created_at: string
          front_url: string | null
          gross_price: number | null
          gross_unit_price: number | null
          id: string
          is_available: boolean
          name: string
          name_extra: string | null
          source_id: string
          synced_at: string
          unit_price_unit: string | null
          updated_at: string
        }
        Insert: {
          archived_at?: string | null
          brand?: string | null
          created_at?: string
          front_url?: string | null
          gross_price?: number | null
          gross_unit_price?: number | null
          id?: string
          is_available?: boolean
          name: string
          name_extra?: string | null
          source_id: string
          synced_at?: string
          unit_price_unit?: string | null
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          brand?: string | null
          created_at?: string
          front_url?: string | null
          gross_price?: number | null
          gross_unit_price?: number | null
          id?: string
          is_available?: boolean
          name?: string
          name_extra?: string | null
          source_id?: string
          synced_at?: string
          unit_price_unit?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      program_days: {
        Row: {
          created_at: string
          description: string | null
          id: string
          kind: string
          name: string
          planned_weekday: number | null
          position: number
          program_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          kind?: string
          name: string
          planned_weekday?: number | null
          position?: number
          program_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          kind?: string
          name?: string
          planned_weekday?: number | null
          position?: number
          program_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_days_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "training_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      program_exercises: {
        Row: {
          alternative_exercise_id: string | null
          created_at: string
          exercise_id: string
          id: string
          notes: string | null
          position: number
          program_day_id: string
          rep_max: number | null
          rep_min: number | null
          rest_max_s: number | null
          rest_min_s: number | null
          rpe_max: number | null
          rpe_min: number | null
          sets: number
          updated_at: string
          user_id: string
        }
        Insert: {
          alternative_exercise_id?: string | null
          created_at?: string
          exercise_id: string
          id?: string
          notes?: string | null
          position?: number
          program_day_id: string
          rep_max?: number | null
          rep_min?: number | null
          rest_max_s?: number | null
          rest_min_s?: number | null
          rpe_max?: number | null
          rpe_min?: number | null
          sets: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          alternative_exercise_id?: string | null
          created_at?: string
          exercise_id?: string
          id?: string
          notes?: string | null
          position?: number
          program_day_id?: string
          rep_max?: number | null
          rep_min?: number | null
          rest_max_s?: number | null
          rest_min_s?: number | null
          rpe_max?: number | null
          rpe_min?: number | null
          sets?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_exercises_alternative_exercise_id_fkey"
            columns: ["alternative_exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "program_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "program_exercises_program_day_id_fkey"
            columns: ["program_day_id"]
            isOneToOne: false
            referencedRelation: "program_days"
            referencedColumns: ["id"]
          },
        ]
      }
      training_programs: {
        Row: {
          created_at: string
          cycle_weeks: number
          days_per_week: number | null
          deload_week: number | null
          ends_on: string | null
          equipment: string | null
          experience: string | null
          goal: string | null
          id: string
          limitations: string | null
          name: string
          principles: string | null
          session_minutes: number | null
          starts_on: string
          updated_at: string
          user_id: string
          wishes: string | null
        }
        Insert: {
          created_at?: string
          cycle_weeks?: number
          days_per_week?: number | null
          deload_week?: number | null
          ends_on?: string | null
          equipment?: string | null
          experience?: string | null
          goal?: string | null
          id?: string
          limitations?: string | null
          name: string
          principles?: string | null
          session_minutes?: number | null
          starts_on: string
          updated_at?: string
          user_id?: string
          wishes?: string | null
        }
        Update: {
          created_at?: string
          cycle_weeks?: number
          days_per_week?: number | null
          deload_week?: number | null
          ends_on?: string | null
          equipment?: string | null
          experience?: string | null
          goal?: string | null
          id?: string
          limitations?: string | null
          name?: string
          principles?: string | null
          session_minutes?: number | null
          starts_on?: string
          updated_at?: string
          user_id?: string
          wishes?: string | null
        }
        Relationships: []
      }
      trips: {
        Row: {
          category: string | null
          city: string | null
          companions: string | null
          cost_nok: number | null
          country_code: string
          created_at: string
          ended_on: string
          id: string
          notes: string | null
          rating: number | null
          started_on: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string | null
          city?: string | null
          companions?: string | null
          cost_nok?: number | null
          country_code: string
          created_at?: string
          ended_on: string
          id?: string
          notes?: string | null
          rating?: number | null
          started_on: string
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          category?: string | null
          city?: string | null
          companions?: string | null
          cost_nok?: number | null
          country_code?: string
          created_at?: string
          ended_on?: string
          id?: string
          notes?: string | null
          rating?: number | null
          started_on?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      workout_exercises: {
        Row: {
          created_at: string
          exercise_id: string
          id: string
          note: string | null
          position: number
          updated_at: string
          user_id: string
          workout_id: string
        }
        Insert: {
          created_at?: string
          exercise_id: string
          id?: string
          note?: string | null
          position?: number
          updated_at?: string
          user_id?: string
          workout_id: string
        }
        Update: {
          created_at?: string
          exercise_id?: string
          id?: string
          note?: string | null
          position?: number
          updated_at?: string
          user_id?: string
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_exercises_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_sets: {
        Row: {
          created_at: string
          distance_m: number | null
          id: string
          position: number
          reps: number | null
          seconds: number | null
          updated_at: string
          user_id: string
          weight_kg: number | null
          workout_exercise_id: string
        }
        Insert: {
          created_at?: string
          distance_m?: number | null
          id?: string
          position?: number
          reps?: number | null
          seconds?: number | null
          updated_at?: string
          user_id?: string
          weight_kg?: number | null
          workout_exercise_id: string
        }
        Update: {
          created_at?: string
          distance_m?: number | null
          id?: string
          position?: number
          reps?: number | null
          seconds?: number | null
          updated_at?: string
          user_id?: string
          weight_kg?: number | null
          workout_exercise_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_sets_workout_exercise_id_fkey"
            columns: ["workout_exercise_id"]
            isOneToOne: false
            referencedRelation: "workout_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      workouts: {
        Row: {
          created_at: string
          ended_at: string | null
          id: string
          notes: string | null
          performed_on: string
          program_day_id: string | null
          source: string
          source_ref: string | null
          started_at: string
          title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          ended_at?: string | null
          id?: string
          notes?: string | null
          performed_on: string
          program_day_id?: string | null
          source?: string
          source_ref?: string | null
          started_at?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          id?: string
          notes?: string | null
          performed_on?: string
          program_day_id?: string | null
          source?: string
          source_ref?: string | null
          started_at?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workouts_program_day_id_fkey"
            columns: ["program_day_id"]
            isOneToOne: false
            referencedRelation: "program_days"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
