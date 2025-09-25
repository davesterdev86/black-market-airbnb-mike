import { RouterProvider } from 'react-router-dom';
import { ChakraProvider } from '@chakra-ui/react';
import { AuthProvider } from '../contexts/AuthContext';
import { ModalProvider } from '../modal/ModalContext';
import { router } from './router';
import { theme } from '../style/theme';

export function App() {
  return (
    <ChakraProvider value={theme}>
      <AuthProvider>
        <ModalProvider>
          <RouterProvider router={router} />
        </ModalProvider>
      </AuthProvider>
    </ChakraProvider>
  );
}

export default App;
