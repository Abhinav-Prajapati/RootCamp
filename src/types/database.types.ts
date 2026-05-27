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
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      modules: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          difficulty: string | null
          icon: string | null
          id: string
          is_published: boolean | null
          section: string | null
          slug: string
          tags: string[] | null
          title: string
          type: string | null
          updated_at: string
          updated_by: string | null
          xp_reward: number | null
        }
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          difficulty?: string | null
          icon?: string | null
          id: string
          is_published?: boolean | null
          section?: string | null
          slug: string
          tags?: string[] | null
          title: string
          type?: string | null
          updated_at?: string
          updated_by?: string | null
          xp_reward?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          difficulty?: string | null
          icon?: string | null
          id?: string
          is_published?: boolean | null
          section?: string | null
          slug?: string
          tags?: string[] | null
          title?: string
          type?: string | null
          updated_at?: string
          updated_by?: string | null
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "modules_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modules_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          modules_completed: number | null
          name: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          total_xp: number | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id: string
          modules_completed?: number | null
          name?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          total_xp?: number | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          modules_completed?: number | null
          name?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          total_xp?: number | null
        }
        Relationships: []
      }
      tasks: {
        Row: {
          cleanup_script: string | null
          created_at: string
          ctf_flag: string | null
          description: string | null
          has_setup: boolean | null
          id: string
          is_ctf: boolean | null
          order_index: number | null
          setup_script: string | null
          title: string
          topic_id: string
          updated_at: string
          verify_command: string | null
          xp: number
        }
        Insert: {
          cleanup_script?: string | null
          created_at?: string
          ctf_flag?: string | null
          description?: string | null
          has_setup?: boolean | null
          id: string
          is_ctf?: boolean | null
          order_index?: number | null
          setup_script?: string | null
          title: string
          topic_id: string
          updated_at?: string
          verify_command?: string | null
          xp?: number
        }
        Update: {
          cleanup_script?: string | null
          created_at?: string
          ctf_flag?: string | null
          description?: string | null
          has_setup?: boolean | null
          id?: string
          is_ctf?: boolean | null
          order_index?: number | null
          setup_script?: string | null
          title?: string
          topic_id?: string
          updated_at?: string
          verify_command?: string | null
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "tasks_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      topic_progress: {
        Row: {
          completed_at: string | null
          id: string
          status: string
          topic_id: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          id?: string
          status?: string
          topic_id: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          status?: string
          topic_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topic_progress_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      topics: {
        Row: {
          add_terminal_by_default: boolean
          content: string | null
          created_at: string
          created_by: string | null
          id: string
          module_id: string
          order_index: number | null
          title: string
          updated_at: string
          updated_by: string | null
          xp_reward: number | null
        }
        Insert: {
          add_terminal_by_default?: boolean
          content?: string | null
          created_at?: string
          created_by?: string | null
          id: string
          module_id: string
          order_index?: number | null
          title: string
          updated_at?: string
          updated_by?: string | null
          xp_reward?: number | null
        }
        Update: {
          add_terminal_by_default?: boolean
          content?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          module_id?: string
          order_index?: number | null
          title?: string
          updated_at?: string
          updated_by?: string | null
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "topics_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topics_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topics_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_progress: {
        Row: {
          completed_at: string
          id: string
          status: string
          task_id: string
          user_id: string
        }
        Insert: {
          completed_at?: string
          id?: string
          status: string
          task_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          status?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_progress_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      user_task_xp_awards: {
        Row: {
          awarded_at: string | null
          id: string
          task_id: string
          user_id: string
          xp_amount: number
        }
        Insert: {
          awarded_at?: string | null
          id?: string
          task_id: string
          user_id: string
          xp_amount: number
        }
        Update: {
          awarded_at?: string | null
          id?: string
          task_id?: string
          user_id?: string
          xp_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "user_task_xp_awards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_topic_xp_awards: {
        Row: {
          awarded_at: string | null
          id: string
          topic_id: string
          user_id: string
          xp_amount: number
        }
        Insert: {
          awarded_at?: string | null
          id?: string
          topic_id: string
          user_id: string
          xp_amount: number
        }
        Update: {
          awarded_at?: string | null
          id?: string
          topic_id?: string
          user_id?: string
          xp_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "user_topic_xp_awards_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_and_update_module_completion: {
        Args: { p_module_id: string; p_user_id: string }
        Returns: undefined
      }
      complete_informational_topic: {
        Args: { p_topic_id: string; p_user_id: string }
        Returns: boolean
      }
      complete_topic: {
        Args: { p_topic_id: string; p_user_id: string }
        Returns: boolean
      }
      custom_access_token_hook: { Args: { event: Json }; Returns: Json }
      get_my_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      increment_modules_completed: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      increment_user_xp: {
        Args: { p_task_id: string; p_user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      user_role: "user" | "editor" | "admin"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      user_role: ["user", "editor", "admin"],
    },
  },
} as const
