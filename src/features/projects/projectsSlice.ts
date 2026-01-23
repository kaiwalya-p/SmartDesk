import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '@/lib/supabase';
import { Project } from '@/types';

interface ProjectsState {
  items: Project[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ProjectsState = {
  items: [],
  isLoading: false,
  error: null,
};

export const fetchProjects = createAsyncThunk(
  'projects/fetchAll',
  async (_, { rejectWithValue }) => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return rejectWithValue(error.message);
    return data as Project[];
  }
);

export const createProject = createAsyncThunk(
  'projects/create',
  async (
    payload: { name: string; description: string; owner_id: string },
    { rejectWithValue }
  ) => {
    const { data, error } = await supabase
      .from('projects')
      .insert(payload)
      .select()
      .single();
    if (error) return rejectWithValue(error.message);
    return data as Project;
  }
);

export const deleteProject = createAsyncThunk(
  'projects/delete',
  async (projectId: string, { rejectWithValue }) => {
    const { error } = await supabase.from('projects').delete().eq('id', projectId);
    if (error) return rejectWithValue(error.message);
    return projectId;
  }
);

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchProjects.fulfilled, (state, action) => { state.isLoading = false; state.items = action.payload; })
      .addCase(fetchProjects.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as string; })
      .addCase(createProject.fulfilled, (state, action) => { state.items.unshift(action.payload); })
      .addCase(deleteProject.fulfilled, (state, action) => { state.items = state.items.filter((p) => p.id !== action.payload); });
  },
});

export default projectsSlice.reducer;