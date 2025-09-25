import { Center, Heading, Text, VStack } from '@chakra-ui/react';

export const HomePage = () => {
  return (
    <Center h="100vh" w="100%">
      <VStack gap={4}>
        <Heading size="2xl" color="blue.600">
          Welcome to Your App
        </Heading>
        <Text fontSize="lg" color="gray.600">
          This is a basic home page with centered text
        </Text>
      </VStack>
    </Center>
  );
};
