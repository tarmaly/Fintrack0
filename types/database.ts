export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          created_at: string
          metadata: Json | null
        }
        Insert: {
          id?: string
          email: string
          created_at?: string
          metadata?: Json | null
        }
        Update: {
          email?: string
          metadata?: Json | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          merchant_id: string | null
          category_id: string | null
          amount: number
          date: string
          time: string | null
          card_last_four: string | null
          account: string | null
          raw_text: string
          confidence_score: number
          reviewed: boolean
          archived_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          merchant_id?: string | null
          category_id?: string | null
          amount: number
          date: string
          time?: string | null
          card_last_four?: string | null
          account?: string | null
          raw_text: string
          confidence_score: number
          reviewed?: boolean
          archived_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          merchant_id?: string | null
          category_id?: string | null
          amount?: number
          date?: string
          time?: string | null
          card_last_four?: string | null
          account?: string | null
          reviewed?: boolean
          archived_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          id: string
          user_id: string
          name: string
          color: string | null
          is_system: boolean
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          color?: string | null
          is_system?: boolean
        }
        Update: {
          name?: string
          color?: string | null
        }
        Relationships: []
      }
      merchants: {
        Row: {
          id: string
          user_id: string
          name: string
          aliases: string[]
          category_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          aliases?: string[]
          category_id?: string | null
          created_at?: string
        }
        Update: {
          name?: string
          aliases?: string[]
          category_id?: string | null
        }
        Relationships: []
      }
      upload_history: {
        Row: {
          id: string
          user_id: string
          raw_input: string
          extracted_json: Json | null
          status: 'success' | 'review_needed' | 'error'
          error_message: string | null
          transaction_id: string | null
          created_at: string
          processed_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          raw_input: string
          extracted_json?: Json | null
          status: 'success' | 'review_needed' | 'error'
          error_message?: string | null
          transaction_id?: string | null
          created_at?: string
          processed_at?: string | null
        }
        Update: {
          extracted_json?: Json | null
          status?: 'success' | 'review_needed' | 'error'
          error_message?: string | null
          transaction_id?: string | null
          processed_at?: string | null
        }
        Relationships: []
      }
      recurring_payments: {
        Row: {
          id: string
          user_id: string
          merchant_id: string
          amount: number
          frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annual'
          next_due_date: string
          last_occurrence: string
          occurrence_count: number
          confidence: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          merchant_id: string
          amount: number
          frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annual'
          next_due_date: string
          last_occurrence: string
          occurrence_count?: number
          confidence: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          frequency?: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annual'
          next_due_date?: string
          last_occurrence?: string
          occurrence_count?: number
          confidence?: number
          is_active?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      review_queue: {
        Row: {
          id: string
          user_id: string
          upload_history_id: string
          extracted_json: Json
          reason: 'low_confidence' | 'duplicate' | 'merchant_unknown' | 'other'
          status: 'pending' | 'approved' | 'rejected' | 'edited'
          user_notes: string | null
          resolved_transaction_id: string | null
          created_at: string
          resolved_at: string | null
          resolved_by: string | null
        }
        Insert: {
          id?: string
          user_id: string
          upload_history_id: string
          extracted_json: Json
          reason: 'low_confidence' | 'duplicate' | 'merchant_unknown' | 'other'
          status?: 'pending' | 'approved' | 'rejected' | 'edited'
          user_notes?: string | null
          resolved_transaction_id?: string | null
          created_at?: string
          resolved_at?: string | null
          resolved_by?: string | null
        }
        Update: {
          status?: 'pending' | 'approved' | 'rejected' | 'edited'
          user_notes?: string | null
          resolved_transaction_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
        }
        Relationships: []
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
