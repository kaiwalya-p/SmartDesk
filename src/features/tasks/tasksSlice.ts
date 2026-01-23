import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '@/lib/supabase';
import { Task } from '@/types';
import { cancelTaskReminder } from '@/lib/notifications'

interface TasksState {
  items: Task[];
  isLoading: boolean;
  error: string | null;
}

const initialState: TasksState = {
  items: [],
  isLoading: false,
  error: null,
};

export const fetchTasks = createAsyncThunk(
  'tasks/fetchAll',
  async (_, { rejectWithValue }) => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return rejectWithValue(error.message);
    return data as Task[];
  }
);

export const createTask = createAsyncThunk(
  'tasks/create',
  async (
    payload: {
      title: string;
      description?: string;
      status: Task['status'];
      priority: Task['priority'];
      due_date?: string;
      project_id?: string;
      created_by: string;
    },
    { rejectWithValue }
  ) => {
    const { data, error } = await supabase
      .from('tasks')
      .insert(payload)
      .select()
      .single();
    if (error) return rejectWithValue(error.message);
    return data as Task;
  }
);

export const updateTask = createAsyncThunk(
  'tasks/update',
  async (
    { id, updates }: { id: string; updates: Partial<Task> },
    { rejectWithValue }
  ) => {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) return rejectWithValue(error.message);
    return data as Task;
  }
);

export const deleteTask = createAsyncThunk(
  'tasks/delete',
  async (taskId: string, { rejectWithValue }) => {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) return rejectWithValue(error.message);
    try {
      await cancelTaskReminder(taskId);
    } catch (e) {
      console.warn('Failed to cancel task reminder:', e);
    }
    return taskId;
  }
);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchTasks.fulfilled, (state, action) => { state.isLoading = false; state.items = action.payload; })
      .addCase(fetchTasks.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as string; })
      .addCase(createTask.fulfilled, (state, action) => { state.items.unshift(action.payload); })
      .addCase(updateTask.fulfilled, (state, action) => {
        const idx = state.items.findIndex((t) => t.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t.id !== action.payload);
      });
  },
});

export default tasksSlice.reducer;