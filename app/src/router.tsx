import { createBrowserRouter, Outlet } from 'react-router'
import { Component as Home } from './routes/Home.tsx'
import { Oops } from './routes/Oops.tsx'

// each screen is its own file and loads only when it is opened. Home is what is opened first, so it comes at once
export const router = createBrowserRouter([
  {
    element: <Outlet />,
    errorElement: <Oops />,
    hydrateFallbackElement: <p role="status">Loading</p>,
    children: [
      { path: '/', Component: Home },
      { path: '/start', lazy: () => import('./routes/Start.tsx') },
      { path: '/lesson/:id', lazy: () => import('./routes/Lesson.tsx') },
      { path: '/use/:id', lazy: () => import('./routes/Use.tsx') },
      { path: '/review', lazy: () => import('./routes/Review.tsx') },
      { path: '/scenes', lazy: () => import('./routes/Scenes.tsx') },
      { path: '/scene/:id', lazy: () => import('./routes/Scene.tsx') },
      { path: '/story/:id', lazy: () => import('./routes/Scene.tsx') },
      { path: '/look/:kind/:id', lazy: () => import('./routes/Look.tsx') },
      { path: '/search', lazy: () => import('./routes/Search.tsx') },
      { path: '/forge', lazy: () => import('./routes/Forge.tsx') },
      { path: '/switchyard', lazy: () => import('./routes/Switchyard.tsx') },
      { path: '/konbini', lazy: () => import('./routes/Konbini.tsx') },
      { path: '/doubts', lazy: () => import('./routes/Doubts.tsx') },
      { path: '/me', lazy: () => import('./routes/Me.tsx') },
      { path: '/settings', lazy: () => import('./routes/Settings.tsx') },
      { path: '/exam/:id', lazy: () => import('./routes/Exam.tsx') },
      { path: '/about', lazy: () => import('./routes/About.tsx') },
      { path: '/parts', lazy: () => import('./routes/Parts.tsx') },
      { path: '*', lazy: () => import('./routes/Lost.tsx') },
    ],
  },
])
