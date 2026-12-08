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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      erp_transactions: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string
          id: string
          transaction_date: string
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          description: string
          id?: string
          transaction_date?: string
          type: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string
          id?: string
          transaction_date?: string
          type?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          job_title: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          job_title?: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          job_title?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      pub_items: {
        Row: {
          available: boolean
          category: string
          cost_price: number
          created_at: string
          description: string
          featured: boolean
          garnish_note: string
          id: string
          name: string
          price: number
          stock_qty: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          category: string
          cost_price?: number
          created_at?: string
          description?: string
          featured?: boolean
          garnish_note?: string
          id?: string
          name: string
          price: number
          stock_qty?: number
          updated_at?: string
        }
        Update: {
          available?: boolean
          category?: string
          cost_price?: number
          created_at?: string
          description?: string
          featured?: boolean
          garnish_note?: string
          id?: string
          name?: string
          price?: number
          stock_qty?: number
          updated_at?: string
        }
        Relationships: []
      }
      pub_orders: {
        Row: {
          created_at: string
          customer_name: string
          id: string
          items: NonNullable<Json>
          notes: string | null
          status: string
          table_number: string
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          status?: string
          table_number?: string
          total_amount?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_name?: string
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          status?: string
          table_number?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vehicle_leads: {
        Row: {
          created_at: string
          customer_name: string
          email: string | null
          id: string
          message: string | null
          phone: string
          status: string
          vehicle_id: string | null
          vehicle_label: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          email?: string | null
          id?: string
          message?: string | null
          phone: string
          status?: string
          vehicle_id?: string | null
          vehicle_label?: string
        }
        Update: {
          created_at?: string
          customer_name?: string
          email?: string | null
          id?: string
          message?: string | null
          phone?: string
          status?: string
          vehicle_id?: string | null
          vehicle_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_leads_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_sync_runs: {
        Row: {
          created_by: string | null
          error_message: string | null
          finished_at: string | null
          id: string
          source: string
          source_last_update: string | null
          started_at: string
          status: string
          trigger_type: string
          vehicles_created: number
          vehicles_found: number
          vehicles_sold: number
          vehicles_updated: number
        }
        ComputedFields: never
        Insert: {
          created_by?: string | null
          error_message?: string | null
          finished_at?: string | null
          id?: string
          source?: string
          source_last_update?: string | null
          started_at?: string
          status?: string
          trigger_type: string
          vehicles_created?: number
          vehicles_found?: number
          vehicles_sold?: number
          vehicles_updated?: number
        }
        Update: {
          created_by?: string | null
          error_message?: string | null
          finished_at?: string | null
          id?: string
          source?: string
          source_last_update?: string | null
          started_at?: string
          status?: string
          trigger_type?: string
          vehicles_created?: number
          vehicles_found?: number
          vehicles_sold?: number
          vehicles_updated?: number
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          brand: string
          color: string
          cost_price: number
          created_at: string
          description: string
          external_id: string | null
          featured: boolean
          fuel: string
          id: string
          image_url: string
          km: number
          model: string
          optionals: string[]
          plate_end: string | null
          price: number
          source: string
          source_synced_at: string | null
          source_url: string | null
          status: string
          transmission: string
          updated_at: string
          version: string
          year_fab: number
          year_model: number
        }
        ComputedFields: never
        Insert: {
          brand: string
          color?: string
          cost_price?: number
          created_at?: string
          description?: string
          external_id?: string | null
          featured?: boolean
          fuel?: string
          id?: string
          image_url?: string
          km?: number
          model: string
          optionals?: string[]
          plate_end?: string | null
          price: number
          source?: string
          source_synced_at?: string | null
          source_url?: string | null
          status?: string
          transmission?: string
          updated_at?: string
          version?: string
          year_fab: number
          year_model: number
        }
        Update: {
          brand?: string
          color?: string
          cost_price?: number
          created_at?: string
          description?: string
          external_id?: string | null
          featured?: boolean
          fuel?: string
          id?: string
          image_url?: string
          km?: number
          model?: string
          optionals?: string[]
          plate_end?: string | null
          price?: number
          source?: string
          source_synced_at?: string | null
          source_url?: string | null
          status?: string
          transmission?: string
          updated_at?: string
          version?: string
          year_fab?: number
          year_model?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_erp_administrator: { Args: { _email: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      list_erp_administrators: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          full_name: string
          granted_at: string
          user_id: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "staff" | "user"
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
    Enums: {
      app_role: ["admin", "staff", "user"],
    },
  },
} as const
