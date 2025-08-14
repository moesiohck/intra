import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://xzdptiqszdsfrnbvjksz.supabase.co'; 
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh6ZHB0aXFzemRzZnJuYnZqa3N6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk4NDQ1OTAsImV4cCI6MjA2NTQyMDU5MH0.FPKeVzbRlyiQsp5S8zdPHoOI4wVStoqx7_WgoVvwruI'; 

export const supabase = (supabaseUrl && supabaseAnonKey) ? createClient(supabaseUrl, supabaseAnonKey) : null;

export const initializeSupabaseClient = (url, key) => {
  if (url && key) {
    return createClient(url, key);
  }
  return null;
};