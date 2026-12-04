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
  public: {
    Tables: {
      access_groups: {
        Row: {
          created_at: string
          id: string
          is_default: boolean
          name: string
          permissions: NonNullable<Json>
          restaurant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_default?: boolean
          name: string
          permissions?: NonNullable<Json>
          restaurant_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_default?: boolean
          name?: string
          permissions?: NonNullable<Json>
          restaurant_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      admin_expenses: {
        Row: {
          amount: number
          category: string | null
          category_id: string | null
          created_at: string
          created_by: string | null
          description: string
          expense_date: string
          id: string
          notes: string | null
          receipt_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category?: string | null
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description: string
          expense_date?: string
          id?: string
          notes?: string | null
          receipt_url?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          category?: string | null
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          expense_date?: string
          id?: string
          notes?: string | null
          receipt_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_expenses_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_stock_groups: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      admin_stock_movements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          quantity: number
          reference_id: string | null
          subgroup_id: string
          type: Database["public"]["Enums"]["admin_stock_movement_type"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          quantity: number
          reference_id?: string | null
          subgroup_id: string
          type: Database["public"]["Enums"]["admin_stock_movement_type"]
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          quantity?: number
          reference_id?: string | null
          subgroup_id?: string
          type?: Database["public"]["Enums"]["admin_stock_movement_type"]
        }
        Relationships: [
          {
            foreignKeyName: "admin_stock_movements_subgroup_id_fkey"
            columns: ["subgroup_id"]
            isOneToOne: false
            referencedRelation: "admin_stock_subgroups"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_stock_subgroups: {
        Row: {
          created_at: string
          group_id: string
          id: string
          is_active: boolean
          name: string
          quantity: number
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          is_active?: boolean
          name: string
          quantity?: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          is_active?: boolean
          name?: string
          quantity?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_stock_subgroups_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "admin_stock_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      art_library: {
        Row: {
          category_id: string | null
          created_at: string
          created_by: string | null
          file_key: string
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          format: string | null
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          file_key: string
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          format?: string | null
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          file_key?: string
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          format?: string | null
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "art_library_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "art_library_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      art_library_categories: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      audit_external_links: {
        Row: {
          audit_month: string
          created_at: string
          created_by: string | null
          id: string
          restaurant_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          audit_month: string
          created_at?: string
          created_by?: string | null
          id?: string
          restaurant_id: string
          token: string
        }
        Update: {
          audit_month?: string
          created_at?: string
          created_by?: string | null
          id?: string
          restaurant_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_external_links_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_groups: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      audit_scores: {
        Row: {
          audit_id: string
          created_at: string
          group_id: string | null
          group_name: string
          id: string
          notes: string | null
          photo_url: string | null
          score: number
        }
        ComputedFields: never
        Insert: {
          audit_id: string
          created_at?: string
          group_id?: string | null
          group_name: string
          id?: string
          notes?: string | null
          photo_url?: string | null
          score?: number
        }
        Update: {
          audit_id?: string
          created_at?: string
          group_id?: string | null
          group_name?: string
          id?: string
          notes?: string | null
          photo_url?: string | null
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "audit_scores_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "audits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_scores_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "audit_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      audits: {
        Row: {
          audit_month: string
          auditor_name: string | null
          avg_score: number
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          restaurant_id: string
          source: string
          status: string
        }
        ComputedFields: never
        Insert: {
          audit_month: string
          auditor_name?: string | null
          avg_score?: number
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          restaurant_id: string
          source?: string
          status?: string
        }
        Update: {
          audit_month?: string
          auditor_name?: string | null
          avg_score?: number
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          restaurant_id?: string
          source?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "audits_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      bio_restaurant_links: {
        Row: {
          created_at: string
          custom_url: string | null
          enabled: boolean
          id: string
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custom_url?: string | null
          enabled?: boolean
          id?: string
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          custom_url?: string | null
          enabled?: boolean
          id?: string
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bio_restaurant_links_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      bio_settings: {
        Row: {
          careers_enabled: boolean
          franchise_enabled: boolean
          franchise_url: string | null
          id: boolean
          order_enabled: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          careers_enabled?: boolean
          franchise_enabled?: boolean
          franchise_url?: string | null
          id?: boolean
          order_enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          careers_enabled?: boolean
          franchise_enabled?: boolean
          franchise_url?: string | null
          id?: boolean
          order_enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      bulk_campaign_recipients: {
        Row: {
          campaign_id: string
          created_at: string
          customer_id: string | null
          error: string | null
          id: string
          name: string | null
          phone: string
          sent_at: string | null
          status: Database["public"]["Enums"]["bulk_recipient_status"]
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          customer_id?: string | null
          error?: string | null
          id?: string
          name?: string | null
          phone: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["bulk_recipient_status"]
        }
        Update: {
          campaign_id?: string
          created_at?: string
          customer_id?: string | null
          error?: string | null
          id?: string
          name?: string | null
          phone?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["bulk_recipient_status"]
        }
        Relationships: [
          {
            foreignKeyName: "bulk_campaign_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "bulk_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      bulk_campaigns: {
        Row: {
          created_at: string
          created_by: string | null
          failed: number
          finished_at: string | null
          id: string
          interval_seconds: number
          is_admin: boolean
          last_run_at: string | null
          media_url: string | null
          message_text: string
          name: string
          pause_after_messages: number
          pause_duration_minutes: number
          paused_until: string | null
          restaurant_id: string | null
          sent: number
          sent_in_block: number
          started_at: string | null
          status: Database["public"]["Enums"]["bulk_campaign_status"]
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          failed?: number
          finished_at?: string | null
          id?: string
          interval_seconds?: number
          is_admin?: boolean
          last_run_at?: string | null
          media_url?: string | null
          message_text: string
          name: string
          pause_after_messages?: number
          pause_duration_minutes?: number
          paused_until?: string | null
          restaurant_id?: string | null
          sent?: number
          sent_in_block?: number
          started_at?: string | null
          status?: Database["public"]["Enums"]["bulk_campaign_status"]
          total?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          failed?: number
          finished_at?: string | null
          id?: string
          interval_seconds?: number
          is_admin?: boolean
          last_run_at?: string | null
          media_url?: string | null
          message_text?: string
          name?: string
          pause_after_messages?: number
          pause_duration_minutes?: number
          paused_until?: string | null
          restaurant_id?: string | null
          sent?: number
          sent_in_block?: number
          started_at?: string | null
          status?: Database["public"]["Enums"]["bulk_campaign_status"]
          total?: number
          updated_at?: string
        }
        Relationships: []
      }
      cash_movements: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          method: string
          order_id: string | null
          restaurant_id: string
          session_id: string | null
          type: Database["public"]["Enums"]["cash_movement_type"]
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          method?: string
          order_id?: string | null
          restaurant_id: string
          session_id?: string | null
          type: Database["public"]["Enums"]["cash_movement_type"]
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          method?: string
          order_id?: string | null
          restaurant_id?: string
          session_id?: string | null
          type?: Database["public"]["Enums"]["cash_movement_type"]
        }
        Relationships: [
          {
            foreignKeyName: "cash_movements_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "cash_register_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "v_cash_session_summary"
            referencedColumns: ["session_id"]
          },
        ]
      }
      cash_register_sessions: {
        Row: {
          closed_at: string | null
          closed_by: string | null
          closing_cash_bills: number | null
          closing_cash_coins: number | null
          closing_notes: string | null
          counted_cash: number | null
          created_at: string
          difference: number | null
          expected_cash: number | null
          id: string
          opened_at: string
          opened_by: string
          opening_amount: number
          opening_notes: string | null
          restaurant_id: string
          status: Database["public"]["Enums"]["cash_session_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          closed_by?: string | null
          closing_cash_bills?: number | null
          closing_cash_coins?: number | null
          closing_notes?: string | null
          counted_cash?: number | null
          created_at?: string
          difference?: number | null
          expected_cash?: number | null
          id?: string
          opened_at?: string
          opened_by: string
          opening_amount?: number
          opening_notes?: string | null
          restaurant_id: string
          status?: Database["public"]["Enums"]["cash_session_status"]
          updated_at?: string
        }
        Update: {
          closed_at?: string | null
          closed_by?: string | null
          closing_cash_bills?: number | null
          closing_cash_coins?: number | null
          closing_notes?: string | null
          counted_cash?: number | null
          created_at?: string
          difference?: number | null
          expected_cash?: number | null
          id?: string
          opened_at?: string
          opened_by?: string
          opening_amount?: number
          opening_notes?: string | null
          restaurant_id?: string
          status?: Database["public"]["Enums"]["cash_session_status"]
          updated_at?: string
        }
        Relationships: []
      }
      cash_withdrawals: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          id: string
          reason: string | null
          restaurant_id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          reason?: string | null
          restaurant_id: string
          session_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          reason?: string | null
          restaurant_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_withdrawals_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "cash_register_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_withdrawals_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "v_cash_session_summary"
            referencedColumns: ["session_id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          restaurant_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          restaurant_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          restaurant_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "categories_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          apply_to: string
          code: string
          covers_delivery_fee: boolean
          created_at: string
          customer_type: string
          discount_type: string
          discount_value: number
          ends_at: string | null
          id: string
          is_active: boolean
          min_order_value: number
          name: string
          product_ids: string[]
          restaurant_id: string
          service_delivery: boolean
          service_pickup: boolean
          show_on_menu: boolean
          starts_at: string | null
          updated_at: string
          usage_limit_per_customer: number
          usage_limit_total: number | null
          uses_count: number
        }
        ComputedFields: never
        Insert: {
          apply_to?: string
          code: string
          covers_delivery_fee?: boolean
          created_at?: string
          customer_type?: string
          discount_type?: string
          discount_value?: number
          ends_at?: string | null
          id?: string
          is_active?: boolean
          min_order_value?: number
          name: string
          product_ids?: string[]
          restaurant_id: string
          service_delivery?: boolean
          service_pickup?: boolean
          show_on_menu?: boolean
          starts_at?: string | null
          updated_at?: string
          usage_limit_per_customer?: number
          usage_limit_total?: number | null
          uses_count?: number
        }
        Update: {
          apply_to?: string
          code?: string
          covers_delivery_fee?: boolean
          created_at?: string
          customer_type?: string
          discount_type?: string
          discount_value?: number
          ends_at?: string | null
          id?: string
          is_active?: boolean
          min_order_value?: number
          name?: string
          product_ids?: string[]
          restaurant_id?: string
          service_delivery?: boolean
          service_pickup?: boolean
          show_on_menu?: boolean
          starts_at?: string | null
          updated_at?: string
          usage_limit_per_customer?: number
          usage_limit_total?: number | null
          uses_count?: number
        }
        Relationships: []
      }
      crm_admin_settings: {
        Row: {
          created_at: string
          id: string
          notify_template: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notify_template?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          notify_template?: string
          updated_at?: string
        }
        Relationships: []
      }
      crm_custom_tasks: {
        Row: {
          active: boolean
          applies_to_all: boolean
          client_statuses: string[]
          client_type: string | null
          created_at: string
          created_by: string | null
          filter_days: number | null
          id: string
          message_template: string
          min_orders: number | null
          restaurant_ids: string[]
          selected_customer_ids: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          applies_to_all?: boolean
          client_statuses?: string[]
          client_type?: string | null
          created_at?: string
          created_by?: string | null
          filter_days?: number | null
          id?: string
          message_template?: string
          min_orders?: number | null
          restaurant_ids?: string[]
          selected_customer_ids?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          applies_to_all?: boolean
          client_statuses?: string[]
          client_type?: string | null
          created_at?: string
          created_by?: string | null
          filter_days?: number | null
          id?: string
          message_template?: string
          min_orders?: number | null
          restaurant_ids?: string[]
          selected_customer_ids?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      crm_task_messages: {
        Row: {
          created_at: string
          id: string
          restaurant_id: string
          task_key: string
          template: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          restaurant_id: string
          task_key: string
          template?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          restaurant_id?: string
          task_key?: string
          template?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_task_messages_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_task_sends: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          reference_date: string
          restaurant_id: string
          sent_at: string
          sent_by: string | null
          status: string
          task_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          reference_date: string
          restaurant_id: string
          sent_at?: string
          sent_by?: string | null
          status?: string
          task_key: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          reference_date?: string
          restaurant_id?: string
          sent_at?: string
          sent_by?: string | null
          status?: string
          task_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_task_sends_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_task_sends_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address_cep: string | null
          address_city: string | null
          address_complement: string | null
          address_neighborhood: string | null
          address_number: string | null
          address_state: string | null
          address_street: string | null
          created_at: string
          email: string | null
          id: string
          last_order_at: string | null
          name: string
          notes: string | null
          orders_count: number
          phone: string
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_cep?: string | null
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          created_at?: string
          email?: string | null
          id?: string
          last_order_at?: string | null
          name: string
          notes?: string | null
          orders_count?: number
          phone: string
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          address_cep?: string | null
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          created_at?: string
          email?: string | null
          id?: string
          last_order_at?: string | null
          name?: string
          notes?: string | null
          orders_count?: number
          phone?: string
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      document_categories: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          category_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          doc_type: string
          file_path: string
          id: string
          mime_type: string | null
          name: string
          restaurant_id: string | null
          size_bytes: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          doc_type: string
          file_path: string
          id?: string
          mime_type?: string | null
          name: string
          restaurant_id?: string | null
          size_bytes?: number | null
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          doc_type?: string
          file_path?: string
          id?: string
          mime_type?: string | null
          name?: string
          restaurant_id?: string | null
          size_bytes?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "document_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      evolution_integrations: {
        Row: {
          api_key: string | null
          api_url: string | null
          created_at: string
          enabled: boolean
          id: string
          instance_name: string | null
          instance_token: string | null
          is_admin: boolean
          last_check_at: string | null
          last_status: string | null
          phone_number: string | null
          popup_enabled: boolean
          popup_text: string | null
          popup_whatsapp_message: string | null
          qrcode: string | null
          restaurant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_key?: string | null
          api_url?: string | null
          created_at?: string
          enabled?: boolean
          id?: string
          instance_name?: string | null
          instance_token?: string | null
          is_admin?: boolean
          last_check_at?: string | null
          last_status?: string | null
          phone_number?: string | null
          popup_enabled?: boolean
          popup_text?: string | null
          popup_whatsapp_message?: string | null
          qrcode?: string | null
          restaurant_id?: string | null
          updated_at?: string
        }
        Update: {
          api_key?: string | null
          api_url?: string | null
          created_at?: string
          enabled?: boolean
          id?: string
          instance_name?: string | null
          instance_token?: string | null
          is_admin?: boolean
          last_check_at?: string | null
          last_status?: string | null
          phone_number?: string | null
          popup_enabled?: boolean
          popup_text?: string | null
          popup_whatsapp_message?: string | null
          qrcode?: string | null
          restaurant_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      evolution_message_queue: {
        Row: {
          attempts: number
          created_at: string
          error: string | null
          event_key: string
          id: string
          message: string
          order_id: string | null
          phone: string
          restaurant_id: string
          scheduled_at: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          error?: string | null
          event_key: string
          id?: string
          message: string
          order_id?: string | null
          phone: string
          restaurant_id: string
          scheduled_at?: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          error?: string | null
          event_key?: string
          id?: string
          message?: string
          order_id?: string | null
          phone?: string
          restaurant_id?: string
          scheduled_at?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: []
      }
      evolution_message_templates: {
        Row: {
          created_at: string
          delay_minutes: number
          enabled: boolean
          event_key: string
          id: string
          restaurant_id: string
          template: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delay_minutes?: number
          enabled?: boolean
          event_key: string
          id?: string
          restaurant_id: string
          template?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          delay_minutes?: number
          enabled?: boolean
          event_key?: string
          id?: string
          restaurant_id?: string
          template?: string
          updated_at?: string
        }
        Relationships: []
      }
      expansion_cities: {
        Row: {
          city_name: string
          competitors_count: number | null
          created_at: string
          created_by: string | null
          fastfoods_count: number | null
          gdp: number | null
          ibge_id: string | null
          id: string
          income_per_capita: number | null
          lat: number | null
          lng: number | null
          notes: string | null
          population: number | null
          restaurants_count: number | null
          state_uf: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city_name: string
          competitors_count?: number | null
          created_at?: string
          created_by?: string | null
          fastfoods_count?: number | null
          gdp?: number | null
          ibge_id?: string | null
          id?: string
          income_per_capita?: number | null
          lat?: number | null
          lng?: number | null
          notes?: string | null
          population?: number | null
          restaurants_count?: number | null
          state_uf?: string | null
          updated_at?: string
        }
        Update: {
          city_name?: string
          competitors_count?: number | null
          created_at?: string
          created_by?: string | null
          fastfoods_count?: number | null
          gdp?: number | null
          ibge_id?: string | null
          id?: string
          income_per_capita?: number | null
          lat?: number | null
          lng?: number | null
          notes?: string | null
          population?: number | null
          restaurants_count?: number | null
          state_uf?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      expense_categories: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          requires_description: boolean
          scope: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          requires_description?: boolean
          scope?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          requires_description?: boolean
          scope?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          category: string | null
          category_id: string | null
          created_at: string
          created_by: string | null
          description: string
          expense_date: string
          id: string
          notes: string | null
          receipt_url: string | null
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category?: string | null
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description: string
          expense_date?: string
          id?: string
          notes?: string | null
          receipt_url?: string | null
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          category?: string | null
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          expense_date?: string
          id?: string
          notes?: string | null
          receipt_url?: string | null
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      external_product_links: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          item_name: string
          item_name_normalized: string
          product_id: string
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          item_name: string
          item_name_normalized: string
          product_id: string
          restaurant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          item_name?: string
          item_name_normalized?: string
          product_id?: string
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_product_links_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_product_links_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      external_stock_logs: {
        Row: {
          created_at: string
          external_order_number: string | null
          id: string
          matched_product_id: string | null
          matched_product_name: string | null
          notes: string | null
          order_id: string | null
          order_item_name: string
          order_item_quantity: number
          quantity_debited: number
          restaurant_id: string
          source: string
          status: string
          stock_group_id: string | null
          stock_group_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          external_order_number?: string | null
          id?: string
          matched_product_id?: string | null
          matched_product_name?: string | null
          notes?: string | null
          order_id?: string | null
          order_item_name: string
          order_item_quantity?: number
          quantity_debited?: number
          restaurant_id: string
          source: string
          status: string
          stock_group_id?: string | null
          stock_group_name?: string | null
        }
        Update: {
          created_at?: string
          external_order_number?: string | null
          id?: string
          matched_product_id?: string | null
          matched_product_name?: string | null
          notes?: string | null
          order_id?: string | null
          order_item_name?: string
          order_item_quantity?: number
          quantity_debited?: number
          restaurant_id?: string
          source?: string
          status?: string
          stock_group_id?: string | null
          stock_group_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "external_stock_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_stock_logs_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      ifood_fee_settings: {
        Row: {
          anticipation_enabled: boolean
          anticipation_pct: number
          card_enabled: boolean
          card_pct: number
          commission_enabled: boolean
          commission_pct: number
          created_at: string
          enabled: boolean
          restaurant_id: string
          updated_at: string
          widget_enabled: boolean
          widget_merchant_id: string | null
        }
        ComputedFields: never
        Insert: {
          anticipation_enabled?: boolean
          anticipation_pct?: number
          card_enabled?: boolean
          card_pct?: number
          commission_enabled?: boolean
          commission_pct?: number
          created_at?: string
          enabled?: boolean
          restaurant_id: string
          updated_at?: string
          widget_enabled?: boolean
          widget_merchant_id?: string | null
        }
        Update: {
          anticipation_enabled?: boolean
          anticipation_pct?: number
          card_enabled?: boolean
          card_pct?: number
          commission_enabled?: boolean
          commission_pct?: number
          created_at?: string
          enabled?: boolean
          restaurant_id?: string
          updated_at?: string
          widget_enabled?: boolean
          widget_merchant_id?: string | null
        }
        Relationships: []
      }
      ifood_sales: {
        Row: {
          created_at: string
          created_by: string | null
          date_from: string
          date_to: string
          fees: number
          gross_revenue: number
          id: string
          net_revenue: number
          notes: string | null
          orders_count: number
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          date_from: string
          date_to: string
          fees?: number
          gross_revenue?: number
          id?: string
          net_revenue?: number
          notes?: string | null
          orders_count?: number
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          date_from?: string
          date_to?: string
          fees?: number
          gross_revenue?: number
          id?: string
          net_revenue?: number
          notes?: string | null
          orders_count?: number
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      ihub_events: {
        Row: {
          code: string | null
          created_at: string
          error: string | null
          event_id: string | null
          full_code: string | null
          id: string
          integration_id: string | null
          merchant_id: string | null
          order_id: string | null
          payload: NonNullable<Json>
          processed: boolean
          restaurant_id: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          error?: string | null
          event_id?: string | null
          full_code?: string | null
          id?: string
          integration_id?: string | null
          merchant_id?: string | null
          order_id?: string | null
          payload: NonNullable<Json>
          processed?: boolean
          restaurant_id?: string | null
        }
        Update: {
          code?: string | null
          created_at?: string
          error?: string | null
          event_id?: string | null
          full_code?: string | null
          id?: string
          integration_id?: string | null
          merchant_id?: string | null
          order_id?: string | null
          payload?: NonNullable<Json>
          processed?: boolean
          restaurant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ihub_events_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "ihub_integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ihub_events_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      ihub_integrations: {
        Row: {
          auto_stock_enabled: boolean
          created_at: string
          domain: string
          enabled: boolean
          id: string
          last_event_at: string | null
          last_event_code: string | null
          merchant_id: string | null
          merchant_name: string | null
          restaurant_id: string
          secret_token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_stock_enabled?: boolean
          created_at?: string
          domain: string
          enabled?: boolean
          id?: string
          last_event_at?: string | null
          last_event_code?: string | null
          merchant_id?: string | null
          merchant_name?: string | null
          restaurant_id: string
          secret_token: string
          updated_at?: string
        }
        Update: {
          auto_stock_enabled?: boolean
          created_at?: string
          domain?: string
          enabled?: boolean
          id?: string
          last_event_at?: string | null
          last_event_code?: string | null
          merchant_id?: string | null
          merchant_name?: string | null
          restaurant_id?: string
          secret_token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ihub_integrations_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      implantacao_checklist_items: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      implantacao_checklist_status: {
        Row: {
          checked: boolean
          checked_at: string | null
          checked_by: string | null
          created_at: string
          id: string
          item_id: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checked?: boolean
          checked_at?: string | null
          checked_by?: string | null
          created_at?: string
          id?: string
          item_id: string
          store_id: string
          updated_at?: string
        }
        Update: {
          checked?: boolean
          checked_at?: string | null
          checked_by?: string | null
          created_at?: string
          id?: string
          item_id?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "implantacao_checklist_status_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "implantacao_checklist_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "implantacao_checklist_status_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "implantacao_stores"
            referencedColumns: ["id"]
          },
        ]
      }
      implantacao_stores: {
        Row: {
          city: string | null
          consultant: string | null
          contract_signed_at: string | null
          created_at: string
          expected_opening_at: string | null
          franchisee_name: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          consultant?: string | null
          contract_signed_at?: string | null
          created_at?: string
          expected_opening_at?: string | null
          franchisee_name?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          city?: string | null
          consultant?: string | null
          contract_signed_at?: string | null
          created_at?: string
          expected_opening_at?: string | null
          franchisee_name?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      job_application_rate_limits: {
        Row: {
          created_at: string
          id: number
          ip_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          ip_hash: string
        }
        Update: {
          created_at?: string
          id?: never
          ip_hash?: string
        }
        Relationships: []
      }
      job_applications: {
        Row: {
          birth_date: string
          city: string
          created_at: string
          full_name: string
          id: string
          phone: string
          resume_filename: string
          resume_key: string
          resume_mime_type: string
          resume_size_bytes: number
          sex: string
        }
        ComputedFields: never
        Insert: {
          birth_date: string
          city: string
          created_at?: string
          full_name: string
          id?: string
          phone: string
          resume_filename: string
          resume_key: string
          resume_mime_type: string
          resume_size_bytes: number
          sex: string
        }
        Update: {
          birth_date?: string
          city?: string
          created_at?: string
          full_name?: string
          id?: string
          phone?: string
          resume_filename?: string
          resume_key?: string
          resume_mime_type?: string
          resume_size_bytes?: number
          sex?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          available_capital: number | null
          city: string | null
          created_at: string
          created_by: string | null
          id: string
          name: string
          notes: string | null
          phone: string | null
          position: number
          status: Database["public"]["Enums"]["lead_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available_capital?: number | null
          city?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          position?: number
          status?: Database["public"]["Enums"]["lead_status"]
          updated_at?: string
        }
        Update: {
          available_capital?: number | null
          city?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          position?: number
          status?: Database["public"]["Enums"]["lead_status"]
          updated_at?: string
        }
        Relationships: []
      }
      loyalty_members: {
        Row: {
          created_at: string
          id: string
          name: string
          phone: string
          points: number
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          phone: string
          points?: number
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          phone?: string
          points?: number
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      loyalty_redeem_codes: {
        Row: {
          attempts: number
          code: string
          created_at: string
          expires_at: string
          id: string
          member_id: string
          phone: string
          restaurant_id: string
          reward_id: string | null
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code: string
          created_at?: string
          expires_at?: string
          id?: string
          member_id: string
          phone: string
          restaurant_id: string
          reward_id?: string | null
          used_at?: string | null
        }
        Update: {
          attempts?: number
          code?: string
          created_at?: string
          expires_at?: string
          id?: string
          member_id?: string
          phone?: string
          restaurant_id?: string
          reward_id?: string | null
          used_at?: string | null
        }
        Relationships: []
      }
      loyalty_rewards: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          points_cost: number
          product_id: string | null
          restaurant_id: string
          stock: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          points_cost?: number
          product_id?: string | null
          restaurant_id: string
          stock?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          points_cost?: number
          product_id?: string | null
          restaurant_id?: string
          stock?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      loyalty_settings: {
        Row: {
          created_at: string
          enabled: boolean
          loyalty_description: string | null
          loyalty_rules: string | null
          points_per_real: number
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          loyalty_description?: string | null
          loyalty_rules?: string | null
          points_per_real?: number
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          loyalty_description?: string | null
          loyalty_rules?: string | null
          points_per_real?: number
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      loyalty_transactions: {
        Row: {
          created_at: string
          credited_at: string | null
          id: string
          member_id: string
          order_id: string | null
          points: number
          restaurant_id: string
          status: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credited_at?: string | null
          id?: string
          member_id: string
          order_id?: string | null
          points?: number
          restaurant_id: string
          status?: string
          type?: string
        }
        Update: {
          created_at?: string
          credited_at?: string | null
          id?: string
          member_id?: string
          order_id?: string | null
          points?: number
          restaurant_id?: string
          status?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_transactions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "loyalty_members"
            referencedColumns: ["id"]
          },
        ]
      }
      mystery_shopper_assignments: {
        Row: {
          comments: string | null
          created_at: string
          form_token: string
          id: string
          ratings: Json | null
          restaurant_id: string
          result_token: string
          shopper_id: string | null
          submitted_at: string | null
          total_score: number | null
          updated_at: string
          visit_date: string | null
        }
        ComputedFields: never
        Insert: {
          comments?: string | null
          created_at?: string
          form_token?: string
          id?: string
          ratings?: Json | null
          restaurant_id: string
          result_token?: string
          shopper_id?: string | null
          submitted_at?: string | null
          total_score?: number | null
          updated_at?: string
          visit_date?: string | null
        }
        Update: {
          comments?: string | null
          created_at?: string
          form_token?: string
          id?: string
          ratings?: Json | null
          restaurant_id?: string
          result_token?: string
          shopper_id?: string | null
          submitted_at?: string | null
          total_score?: number | null
          updated_at?: string
          visit_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mystery_shopper_assignments_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mystery_shopper_assignments_shopper_id_fkey"
            columns: ["shopper_id"]
            isOneToOne: false
            referencedRelation: "mystery_shoppers"
            referencedColumns: ["id"]
          },
        ]
      }
      mystery_shopper_config: {
        Row: {
          categories: NonNullable<Json>
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categories?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Update: {
          categories?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      mystery_shopper_responses: {
        Row: {
          assignment_id: string
          comments: string | null
          created_at: string
          id: string
          ratings: Json | null
          result_token: string
          submitted_at: string
          total_score: number | null
          visit_date: string | null
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          comments?: string | null
          created_at?: string
          id?: string
          ratings?: Json | null
          result_token?: string
          submitted_at?: string
          total_score?: number | null
          visit_date?: string | null
        }
        Update: {
          assignment_id?: string
          comments?: string | null
          created_at?: string
          id?: string
          ratings?: Json | null
          result_token?: string
          submitted_at?: string
          total_score?: number | null
          visit_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mystery_shopper_responses_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "mystery_shopper_assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      mystery_shoppers: {
        Row: {
          city: string | null
          cpf: string | null
          created_at: string
          id: string
          name: string
          phone: string | null
          pix_key: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          cpf?: string | null
          created_at?: string
          id?: string
          name: string
          phone?: string | null
          pix_key?: string | null
          updated_at?: string
        }
        Update: {
          city?: string | null
          cpf?: string | null
          created_at?: string
          id?: string
          name?: string
          phone?: string | null
          pix_key?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      operator_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          entity: string | null
          entity_id: string | null
          id: string
          restaurant_id: string
          session_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity?: string | null
          entity_id?: string | null
          id?: string
          restaurant_id: string
          session_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity?: string | null
          entity_id?: string | null
          id?: string
          restaurant_id?: string
          session_id?: string | null
        }
        Relationships: []
      }
      option_groups: {
        Row: {
          allow_repeat: boolean
          created_at: string
          id: string
          image_url: string | null
          is_active: boolean
          max_select: number
          min_select: number
          name: string
          restaurant_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allow_repeat?: boolean
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          max_select?: number
          min_select?: number
          name: string
          restaurant_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          allow_repeat?: boolean
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          max_select?: number
          min_select?: number
          name?: string
          restaurant_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      option_items: {
        Row: {
          created_at: string
          extra_price: number
          group_id: string
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          sort_order: number
          stock_group_id: string | null
          stock_included_in_product: boolean
          stock_quantity_per_unit: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          extra_price?: number
          group_id: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          sort_order?: number
          stock_group_id?: string | null
          stock_included_in_product?: boolean
          stock_quantity_per_unit?: number
        }
        Update: {
          created_at?: string
          extra_price?: number
          group_id?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          sort_order?: number
          stock_group_id?: string | null
          stock_included_in_product?: boolean
          stock_quantity_per_unit?: number
        }
        Relationships: [
          {
            foreignKeyName: "option_items_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "option_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "option_items_stock_group_id_fkey"
            columns: ["stock_group_id"]
            isOneToOne: false
            referencedRelation: "stock_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      order_item_options: {
        Row: {
          created_at: string
          extra_price: number
          group_name: string | null
          id: string
          item_name: string | null
          option_item_id: string | null
          order_item_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          extra_price?: number
          group_name?: string | null
          id?: string
          item_name?: string | null
          option_item_id?: string | null
          order_item_id: string
        }
        Update: {
          created_at?: string
          extra_price?: number
          group_name?: string | null
          id?: string
          item_name?: string | null
          option_item_id?: string | null
          order_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_item_options_option_item_id_fkey"
            columns: ["option_item_id"]
            isOneToOne: false
            referencedRelation: "option_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_item_options_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          order_id: string
          product_id?: string | null
          product_name: string
          quantity: number
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_status_history: {
        Row: {
          changed_at: string
          id: string
          order_id: string
          source: string | null
          status: Database["public"]["Enums"]["order_status"]
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          id?: string
          order_id: string
          source?: string | null
          status: Database["public"]["Enums"]["order_status"]
        }
        Update: {
          changed_at?: string
          id?: string
          order_id?: string
          source?: string | null
          status?: Database["public"]["Enums"]["order_status"]
        }
        Relationships: []
      }
      order_suggestions: {
        Row: {
          created_at: string
          id: string
          product_id: string
          restaurant_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          restaurant_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          restaurant_id?: string
          sort_order?: number
        }
        Relationships: []
      }
      orders: {
        Row: {
          address_cep: string | null
          address_city: string | null
          address_complement: string | null
          address_neighborhood: string | null
          address_notes: string | null
          address_number: string | null
          address_state: string | null
          address_street: string | null
          cash_session_id: string | null
          change_for: number | null
          client_request_id: string | null
          coupon_code: string | null
          coupon_counted: boolean
          created_at: string
          created_by: string | null
          customer_name: string
          customer_phone: string
          delivery_distance_km: number | null
          delivery_fee: number
          delivery_latitude: number | null
          delivery_longitude: number | null
          discount: number
          external_display_id: string | null
          external_order_id: string | null
          external_source: string | null
          id: string
          ifood_subsidy: number
          loyalty_opt_in: boolean
          merchant_subsidy: number
          order_number: number
          order_type: Database["public"]["Enums"]["order_type"]
          payment_method: Database["public"]["Enums"]["payment_method"]
          payment_splits: Json | null
          public_token: string
          restaurant_id: string
          service_fee: number
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_cep?: string | null
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_notes?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          cash_session_id?: string | null
          change_for?: number | null
          client_request_id?: string | null
          coupon_code?: string | null
          coupon_counted?: boolean
          created_at?: string
          created_by?: string | null
          customer_name: string
          customer_phone: string
          delivery_distance_km?: number | null
          delivery_fee?: number
          delivery_latitude?: number | null
          delivery_longitude?: number | null
          discount?: number
          external_display_id?: string | null
          external_order_id?: string | null
          external_source?: string | null
          id?: string
          ifood_subsidy?: number
          loyalty_opt_in?: boolean
          merchant_subsidy?: number
          order_number: number
          order_type?: Database["public"]["Enums"]["order_type"]
          payment_method: Database["public"]["Enums"]["payment_method"]
          payment_splits?: Json | null
          public_token?: string
          restaurant_id: string
          service_fee?: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal: number
          total: number
          updated_at?: string
        }
        Update: {
          address_cep?: string | null
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_notes?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          cash_session_id?: string | null
          change_for?: number | null
          client_request_id?: string | null
          coupon_code?: string | null
          coupon_counted?: boolean
          created_at?: string
          created_by?: string | null
          customer_name?: string
          customer_phone?: string
          delivery_distance_km?: number | null
          delivery_fee?: number
          delivery_latitude?: number | null
          delivery_longitude?: number | null
          discount?: number
          external_display_id?: string | null
          external_order_id?: string | null
          external_source?: string | null
          id?: string
          ifood_subsidy?: number
          loyalty_opt_in?: boolean
          merchant_subsidy?: number
          order_number?: number
          order_type?: Database["public"]["Enums"]["order_type"]
          payment_method?: Database["public"]["Enums"]["payment_method"]
          payment_splits?: Json | null
          public_token?: string
          restaurant_id?: string
          service_fee?: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_cash_session_id_fkey"
            columns: ["cash_session_id"]
            isOneToOne: false
            referencedRelation: "cash_register_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_cash_session_id_fkey"
            columns: ["cash_session_id"]
            isOneToOne: false
            referencedRelation: "v_cash_session_summary"
            referencedColumns: ["session_id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_reconciliation: {
        Row: {
          created_at: string
          fees: number
          gross: number
          id: string
          method: string
          net: number
          orders_count: number
          platform: string
          restaurant_id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fees?: number
          gross?: number
          id?: string
          method: string
          net?: number
          orders_count?: number
          platform: string
          restaurant_id: string
          session_id: string
        }
        Update: {
          created_at?: string
          fees?: number
          gross?: number
          id?: string
          method?: string
          net?: number
          orders_count?: number
          platform?: string
          restaurant_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_reconciliation_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "cash_register_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_reconciliation_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "v_cash_session_summary"
            referencedColumns: ["session_id"]
          },
        ]
      }
      product_option_groups: {
        Row: {
          group_id: string
          max_select_override: number | null
          min_select_override: number | null
          product_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          group_id: string
          max_select_override?: number | null
          min_select_override?: number | null
          product_id: string
          sort_order?: number
        }
        Update: {
          group_id?: string
          max_select_override?: number | null
          min_select_override?: number | null
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_option_groups_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "option_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_option_groups_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_stock_consumption: {
        Row: {
          created_at: string
          group_id: string
          id: string
          product_id: string
          quantity_per_unit: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          product_id: string
          quantity_per_unit?: number
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          product_id?: string
          quantity_per_unit?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_stock_consumption_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "stock_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_stock_consumption_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          original_price: number | null
          price: number
          restaurant_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          original_price?: number | null
          price: number
          restaurant_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          original_price?: number | null
          price?: number
          restaurant_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      promo_calendar_dates: {
        Row: {
          created_at: string
          created_by: string | null
          dismissed_for_year: number | null
          event_date: string
          id: string
          is_recurring: boolean
          message: string
          name: string
          reminder_days_before: number | null
          restaurant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          dismissed_for_year?: number | null
          event_date: string
          id?: string
          is_recurring?: boolean
          message?: string
          name: string
          reminder_days_before?: number | null
          restaurant_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dismissed_for_year?: number | null
          event_date?: string
          id?: string
          is_recurring?: boolean
          message?: string
          name?: string
          reminder_days_before?: number | null
          restaurant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "promo_calendar_dates_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      quero_events: {
        Row: {
          created_at: string
          error: string | null
          event_key: string
          id: string
          integration_id: string | null
          order_code: string | null
          order_id: string | null
          payload: NonNullable<Json>
          processed: boolean
          restaurant_id: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          event_key: string
          id?: string
          integration_id?: string | null
          order_code?: string | null
          order_id?: string | null
          payload: NonNullable<Json>
          processed?: boolean
          restaurant_id?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string
          error?: string | null
          event_key?: string
          id?: string
          integration_id?: string | null
          order_code?: string | null
          order_id?: string | null
          payload?: NonNullable<Json>
          processed?: boolean
          restaurant_id?: string | null
          status?: string | null
        }
        Relationships: []
      }
      quero_fee_settings: {
        Row: {
          commission_enabled: boolean
          commission_pct: number
          created_at: string
          enabled: boolean
          online_payment_enabled: boolean
          online_payment_pct: number
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commission_enabled?: boolean
          commission_pct?: number
          created_at?: string
          enabled?: boolean
          online_payment_enabled?: boolean
          online_payment_pct?: number
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          commission_enabled?: boolean
          commission_pct?: number
          created_at?: string
          enabled?: boolean
          online_payment_enabled?: boolean
          online_payment_pct?: number
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      quero_integrations: {
        Row: {
          auto_stock_enabled: boolean
          created_at: string
          enabled: boolean
          id: string
          last_event_at: string | null
          last_event_code: string | null
          last_poll_at: string | null
          last_reconcile_at: string | null
          last_status: string | null
          place_id: string
          restaurant_id: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto_stock_enabled?: boolean
          created_at?: string
          enabled?: boolean
          id?: string
          last_event_at?: string | null
          last_event_code?: string | null
          last_poll_at?: string | null
          last_reconcile_at?: string | null
          last_status?: string | null
          place_id: string
          restaurant_id: string
          token: string
          updated_at?: string
        }
        Update: {
          auto_stock_enabled?: boolean
          created_at?: string
          enabled?: boolean
          id?: string
          last_event_at?: string | null
          last_event_code?: string | null
          last_poll_at?: string | null
          last_reconcile_at?: string | null
          last_status?: string | null
          place_id?: string
          restaurant_id?: string
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      restaurant_members: {
        Row: {
          access_group_id: string | null
          created_at: string
          id: string
          restaurant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_group_id?: string | null
          created_at?: string
          id?: string
          restaurant_id: string
          user_id: string
        }
        Update: {
          access_group_id?: string | null
          created_at?: string
          id?: string
          restaurant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "restaurant_members_access_group_id_fkey"
            columns: ["access_group_id"]
            isOneToOne: false
            referencedRelation: "access_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "restaurant_members_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurant_stock: {
        Row: {
          created_at: string
          group_id: string
          id: string
          quantity: number
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          quantity?: number
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          quantity?: number
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "restaurant_stock_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "stock_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurants: {
        Row: {
          address_cep: string | null
          address_city: string | null
          address_complement: string | null
          address_neighborhood: string | null
          address_number: string | null
          address_state: string | null
          address_street: string | null
          allow_coupon_creation: boolean
          bulk_campaigns_enabled: boolean
          cover_url: string | null
          cover_urls: NonNullable<Json>
          created_at: string
          delivery_fee_mode: string
          delivery_fixed_fee: number
          delivery_time_max: number | null
          delivery_time_min: number | null
          delivery_zones: NonNullable<Json>
          description: string | null
          facebook_url: string | null
          id: string
          instagram_url: string | null
          is_open: boolean
          kitchen_print_settings: NonNullable<Json>
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          manual_override: Json | null
          name: string
          opening_hours: NonNullable<Json>
          order_acceptance_mode: string
          order_receive_mode: string
          owner_id: string | null
          phone: string | null
          print_settings: NonNullable<Json>
          service_delivery: boolean
          service_pickup: boolean
          slug: string
          updated_at: string
          whatsapp_url: string | null
        }
        ComputedFields: never
        Insert: {
          address_cep?: string | null
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          allow_coupon_creation?: boolean
          bulk_campaigns_enabled?: boolean
          cover_url?: string | null
          cover_urls?: NonNullable<Json>
          created_at?: string
          delivery_fee_mode?: string
          delivery_fixed_fee?: number
          delivery_time_max?: number | null
          delivery_time_min?: number | null
          delivery_zones?: NonNullable<Json>
          description?: string | null
          facebook_url?: string | null
          id?: string
          instagram_url?: string | null
          is_open?: boolean
          kitchen_print_settings?: NonNullable<Json>
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          manual_override?: Json | null
          name: string
          opening_hours?: NonNullable<Json>
          order_acceptance_mode?: string
          order_receive_mode?: string
          owner_id?: string | null
          phone?: string | null
          print_settings?: NonNullable<Json>
          service_delivery?: boolean
          service_pickup?: boolean
          slug: string
          updated_at?: string
          whatsapp_url?: string | null
        }
        Update: {
          address_cep?: string | null
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          allow_coupon_creation?: boolean
          bulk_campaigns_enabled?: boolean
          cover_url?: string | null
          cover_urls?: NonNullable<Json>
          created_at?: string
          delivery_fee_mode?: string
          delivery_fixed_fee?: number
          delivery_time_max?: number | null
          delivery_time_min?: number | null
          delivery_zones?: NonNullable<Json>
          description?: string | null
          facebook_url?: string | null
          id?: string
          instagram_url?: string | null
          is_open?: boolean
          kitchen_print_settings?: NonNullable<Json>
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          manual_override?: Json | null
          name?: string
          opening_hours?: NonNullable<Json>
          order_acceptance_mode?: string
          order_receive_mode?: string
          owner_id?: string | null
          phone?: string | null
          print_settings?: NonNullable<Json>
          service_delivery?: boolean
          service_pickup?: boolean
          slug?: string
          updated_at?: string
          whatsapp_url?: string | null
        }
        Relationships: []
      }
      stock_groups: {
        Row: {
          allow_add: boolean
          allow_set: boolean
          allow_subtract: boolean
          created_at: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allow_add?: boolean
          allow_set?: boolean
          allow_subtract?: boolean
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          allow_add?: boolean
          allow_set?: boolean
          allow_subtract?: boolean
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      stock_movements: {
        Row: {
          consumption_details: NonNullable<Json>
          created_at: string
          created_by: string | null
          group_id: string
          id: string
          notes: string | null
          quantity: number
          reference_id: string | null
          restaurant_id: string
          type: Database["public"]["Enums"]["stock_movement_type"]
        }
        ComputedFields: never
        Insert: {
          consumption_details?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          group_id: string
          id?: string
          notes?: string | null
          quantity: number
          reference_id?: string | null
          restaurant_id: string
          type: Database["public"]["Enums"]["stock_movement_type"]
        }
        Update: {
          consumption_details?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          group_id?: string
          id?: string
          notes?: string | null
          quantity?: number
          reference_id?: string | null
          restaurant_id?: string
          type?: Database["public"]["Enums"]["stock_movement_type"]
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "stock_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      supply_order_item_options: {
        Row: {
          created_at: string
          id: string
          option_name: string
          quantity: number
          supply_order_item_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          option_name: string
          quantity: number
          supply_order_item_id: string
        }
        Update: {
          created_at?: string
          id?: string
          option_name?: string
          quantity?: number
          supply_order_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supply_order_item_options_supply_order_item_id_fkey"
            columns: ["supply_order_item_id"]
            isOneToOne: false
            referencedRelation: "supply_order_items"
            referencedColumns: ["id"]
          },
        ]
      }
      supply_order_items: {
        Row: {
          created_at: string
          id: string
          product_id: string | null
          product_name: string
          quantity: number
          supply_order_id: string
          unit: string | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id?: string | null
          product_name: string
          quantity: number
          supply_order_id: string
          unit?: string | null
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          supply_order_id?: string
          unit?: string | null
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "supply_order_items_supply_order_id_fkey"
            columns: ["supply_order_id"]
            isOneToOne: false
            referencedRelation: "supply_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      supply_orders: {
        Row: {
          accepted_at: string | null
          created_at: string
          created_by: string | null
          delivered_at: string | null
          id: string
          notes: string | null
          restaurant_id: string
          shipped_at: string | null
          status: Database["public"]["Enums"]["supply_order_status"]
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          created_by?: string | null
          delivered_at?: string | null
          id?: string
          notes?: string | null
          restaurant_id: string
          shipped_at?: string | null
          status?: Database["public"]["Enums"]["supply_order_status"]
          total?: number
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          created_by?: string | null
          delivered_at?: string | null
          id?: string
          notes?: string | null
          restaurant_id?: string
          shipped_at?: string | null
          status?: Database["public"]["Enums"]["supply_order_status"]
          total?: number
          updated_at?: string
        }
        Relationships: []
      }
      supply_product_options: {
        Row: {
          admin_stock_subgroup_id: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          product_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          admin_stock_subgroup_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          product_id: string
          sort_order?: number
        }
        Update: {
          admin_stock_subgroup_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "supply_product_options_admin_stock_subgroup_id_fkey"
            columns: ["admin_stock_subgroup_id"]
            isOneToOne: false
            referencedRelation: "admin_stock_subgroups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supply_product_options_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "supply_products"
            referencedColumns: ["id"]
          },
        ]
      }
      supply_products: {
        Row: {
          admin_group_stock_map: NonNullable<Json>
          admin_stock_group_id: string | null
          admin_stock_group_ids: string[]
          created_at: string
          description: string | null
          expense_category_id: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          price: number
          quantity_step: number
          sort_order: number
          stock_group_id: string | null
          total_quantity: number | null
          unit: string
          updated_at: string
          variant_group_name: string | null
        }
        ComputedFields: never
        Insert: {
          admin_group_stock_map?: NonNullable<Json>
          admin_stock_group_id?: string | null
          admin_stock_group_ids?: string[]
          created_at?: string
          description?: string | null
          expense_category_id?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          price?: number
          quantity_step?: number
          sort_order?: number
          stock_group_id?: string | null
          total_quantity?: number | null
          unit?: string
          updated_at?: string
          variant_group_name?: string | null
        }
        Update: {
          admin_group_stock_map?: NonNullable<Json>
          admin_stock_group_id?: string | null
          admin_stock_group_ids?: string[]
          created_at?: string
          description?: string | null
          expense_category_id?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          price?: number
          quantity_step?: number
          sort_order?: number
          stock_group_id?: string | null
          total_quantity?: number | null
          unit?: string
          updated_at?: string
          variant_group_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supply_products_admin_stock_group_id_fkey"
            columns: ["admin_stock_group_id"]
            isOneToOne: false
            referencedRelation: "admin_stock_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supply_products_expense_category_id_fkey"
            columns: ["expense_category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supply_products_stock_group_id_fkey"
            columns: ["stock_group_id"]
            isOneToOne: false
            referencedRelation: "stock_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      support_ticket_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          sender_id: string | null
          sender_role: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          sender_id?: string | null
          sender_role: string
          ticket_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          sender_id?: string | null
          sender_role?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          admin_notes: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          description: string
          handled_by: string | null
          id: string
          in_progress_at: string | null
          photos: NonNullable<Json>
          restaurant_id: string
          status: Database["public"]["Enums"]["support_ticket_status"]
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description: string
          handled_by?: string | null
          id?: string
          in_progress_at?: string | null
          photos?: NonNullable<Json>
          restaurant_id: string
          status?: Database["public"]["Enums"]["support_ticket_status"]
          subject: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          handled_by?: string | null
          id?: string
          in_progress_at?: string | null
          photos?: NonNullable<Json>
          restaurant_id?: string
          status?: Database["public"]["Enums"]["support_ticket_status"]
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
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
    }
    Views: {
      v_cash_session_summary: {
        Row: {
          card_sales: number | null
          cash_sales: number | null
          expected_cash: number | null
          expected_pix: number | null
          manual_in: number | null
          manual_in_cash: number | null
          manual_in_pix: number | null
          manual_out: number | null
          manual_out_cash: number | null
          manual_out_pix: number | null
          opened_at: string | null
          opened_by: string | null
          opening_amount: number | null
          orders_count: number | null
          other_sales: number | null
          pix_sales: number | null
          restaurant_id: string | null
          session_id: string | null
          status: Database["public"]["Enums"]["cash_session_status"] | null
          total_movement: number | null
          total_sales: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      apply_admin_stock_delta: {
        Args: {
          _delta: number
          _notes: string
          _reference: string
          _subgroup_id: string
          _type: Database["public"]["Enums"]["admin_stock_movement_type"]
        }
        Returns: undefined
      }
      apply_stock_delta: {
        Args: {
          _delta: number
          _group_id: string
          _notes: string
          _reference: string
          _restaurant_id: string
          _type: Database["public"]["Enums"]["stock_movement_type"]
        }
        Returns: undefined
      }
      close_cash_session: {
        Args: {
          _counted_card: number
          _counted_cash: number
          _counted_pix: number
          _notes?: string
          _session_id: string
        }
        Returns: Json
      }
      count_orders_by_phone: {
        Args: {
          _coupon_code?: string
          _phones: string[]
          _restaurant_id: string
        }
        Returns: number
      }
      create_loyalty_consultation_code: {
        Args: { _phone: string; _restaurant_id: string }
        Returns: string
      }
      create_loyalty_redeem_code: {
        Args: { _member_id: string; _restaurant_id: string; _reward_id: string }
        Returns: {
          code: string
          id: string
          phone: string
        }[]
      }
      create_pdv_order: {
        Args: {
          _items: Json
          _order: Json
          _request_id: string
          _restaurant_id: string
        }
        Returns: Json
      }
      credit_loyalty_points: { Args: { _tx_id: string }; Returns: undefined }
      customer_exists_by_phone: {
        Args: { _phones: string[]; _restaurant_id: string }
        Returns: boolean
      }
      debit_external_order_stock: {
        Args: { _order_id: string }
        Returns: undefined
      }
      find_or_create_loyalty_member: {
        Args: { _name: string; _phone: string; _restaurant_id: string }
        Returns: string
      }
      get_orders_by_tokens: { Args: { _tokens: string[] }; Returns: Json }
      get_prev_delivery_addresses: {
        Args: { _phones: string[]; _restaurant_id: string }
        Returns: Json
      }
      get_public_order: {
        Args: { _order_id?: string; _token?: string }
        Returns: Json
      }
      get_restaurant_member_emails: {
        Args: { _restaurant_id: string }
        Returns: {
          email: string
          user_id: string
        }[]
      }
      get_restaurant_popup_config: {
        Args: { _restaurant_id: string }
        Returns: {
          popup_enabled: boolean
          popup_text: string
          popup_whatsapp_message: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_restaurant_manager: {
        Args: { _restaurant_id: string; _user_id: string }
        Returns: boolean
      }
      link_external_stock_item: {
        Args: { _log_id: string; _product_id: string; _remember?: boolean }
        Returns: number
      }
      match_external_product: {
        Args: { _name: string; _restaurant_id: string }
        Returns: Record<string, unknown>
      }
      match_product_by_name: {
        Args: { _name: string; _restaurant_id: string }
        Returns: string
      }
      mystery_calculate_score: {
        Args: { _categories: Json; _ratings: Json }
        Returns: number
      }
      mystery_get_form: { Args: { _token: string }; Returns: Json }
      mystery_get_result: { Args: { _token: string }; Returns: Json }
      mystery_submit_form: {
        Args: {
          _comments: string
          _ratings: Json
          _token: string
          _visit_date: string
        }
        Returns: Json
      }
      normalize_br_phone: { Args: { _phone: string }; Returns: string }
      normalize_product_name: { Args: { _n: string }; Returns: string }
      order_stock_components: {
        Args: { _order_id: string }
        Returns: {
          component_type: string
          group_id: string
          item_name: string
          ordered_quantity: number
          quantity: number
          quantity_per_unit: number
        }[]
      }
      product_name_numbers: { Args: { _n: string }; Returns: string }
      product_name_similarity: {
        Args: { _a: string; _b: string }
        Returns: number
      }
      quero_poll_burst: { Args: Record<PropertyKey, never>; Returns: undefined }
      recompute_order_stock: { Args: { _order_id: string }; Returns: undefined }
      record_loyalty_earn: {
        Args: {
          _member_id: string
          _order_id: string
          _points: number
          _restaurant_id: string
        }
        Returns: string
      }
      redeem_loyalty_points: {
        Args: { _member_id: string; _restaurant_id: string; _reward_id: string }
        Returns: string
      }
      reopen_cash_session: { Args: { _session_id: string }; Returns: undefined }
      update_order_payment: {
        Args: { _order_id: string; _splits: Json }
        Returns: Json
      }
      upsert_customer_on_order: {
        Args: {
          _address_cep?: string
          _address_city?: string
          _address_complement?: string
          _address_neighborhood?: string
          _address_number?: string
          _address_state?: string
          _address_street?: string
          _name: string
          _phone: string
          _restaurant_id: string
        }
        Returns: string
      }
      verify_loyalty_consultation_code: {
        Args: { _code: string; _code_id: string }
        Returns: Json
      }
      verify_loyalty_redeem_code: {
        Args: { _code: string; _code_id: string }
        Returns: boolean
      }
    }
    Enums: {
      admin_stock_movement_type:
        | "manual_set"
        | "manual_add"
        | "manual_subtract"
        | "supply_delivery"
      app_role: "master_admin" | "manager" | "customer"
      bulk_campaign_status:
        | "draft"
        | "running"
        | "paused"
        | "completed"
        | "failed"
      bulk_recipient_status: "pending" | "sent" | "failed"
      cash_movement_type:
        | "order_cash"
        | "change_out"
        | "withdrawal"
        | "supply"
        | "adjustment"
        | "opening"
      cash_session_status: "open" | "closed"
      lead_status:
        | "em_espera"
        | "com_interesse"
        | "em_atendimento"
        | "desinteressado"
        | "contrato_fechado"
      order_status:
        | "pending"
        | "accepted"
        | "preparing"
        | "out_for_delivery"
        | "delivered"
        | "cancelled"
        | "awaiting_pickup"
      order_type: "delivery" | "pickup" | "pdv"
      payment_method:
        | "cash"
        | "pix"
        | "card_on_delivery"
        | "online"
        | "card_debit"
        | "card_credit"
        | "mixed"
      stock_movement_type:
        | "supply_delivery"
        | "order_consumption"
        | "order_revert"
        | "manual_adjust"
      supply_order_status: "pending" | "accepted" | "shipped" | "delivered"
      support_ticket_status: "open" | "in_progress" | "completed"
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
      admin_stock_movement_type: [
        "manual_set",
        "manual_add",
        "manual_subtract",
        "supply_delivery",
      ],
      app_role: ["master_admin", "manager", "customer"],
      bulk_campaign_status: [
        "draft",
        "running",
        "paused",
        "completed",
        "failed",
      ],
      bulk_recipient_status: ["pending", "sent", "failed"],
      cash_movement_type: [
        "order_cash",
        "change_out",
        "withdrawal",
        "supply",
        "adjustment",
        "opening",
      ],
      cash_session_status: ["open", "closed"],
      lead_status: [
        "em_espera",
        "com_interesse",
        "em_atendimento",
        "desinteressado",
        "contrato_fechado",
      ],
      order_status: [
        "pending",
        "accepted",
        "preparing",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "awaiting_pickup",
      ],
      order_type: ["delivery", "pickup", "pdv"],
      payment_method: [
        "cash",
        "pix",
        "card_on_delivery",
        "online",
        "card_debit",
        "card_credit",
        "mixed",
      ],
      stock_movement_type: [
        "supply_delivery",
        "order_consumption",
        "order_revert",
        "manual_adjust",
      ],
      supply_order_status: ["pending", "accepted", "shipped", "delivered"],
      support_ticket_status: ["open", "in_progress", "completed"],
    },
  },
} as const
