import { createBrowserRouter, Outlet } from 'react-router-dom';
import { Box } from '@chakra-ui/react';
import { HomePage } from '@/pages';

const Layout = () => {
  return (
    <Box w="100vw" h="100vh">
      <Outlet />
    </Box>
  );
};

export const router: ReturnType<typeof createBrowserRouter> = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [{ index: true, element: <HomePage /> }],
  },
]);
