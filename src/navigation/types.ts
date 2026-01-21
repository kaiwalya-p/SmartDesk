export type AuthStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
};

export type AppTabParamList = {
  Dashboard: undefined;
  Tasks: undefined;
  Projects: undefined;
};

export type AppDrawerParamList = {
  MainTabs: undefined;
  Settings: undefined;
};

export type TasksStackParamList = {
  TaskList: undefined;
  TaskDetail: { taskId: string };
  CreateTask: { projectId?: string };
};

export type ProjectsStackParamList = {
  ProjectList: undefined;
  ProjectDetail: { projectId: string };
  CreateProject: undefined;
};