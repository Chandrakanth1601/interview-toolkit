import { useState } from "react";
import { Box, Button, Text, useToast, VStack, useColorModeValue } from "@chakra-ui/react";
import { executeCode } from "../api";

const Output = ({ editorRef, language }) => {
  const toast = useToast();
  const [output, setOutput] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);

  const panelBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.300", "gray.600");

  const runCode = async () => {
    const sourceCode = editorRef.current.getValue();
    if (!sourceCode) return;
    try {
      setIsLoading(true);
      const { run: result } = await executeCode(language, sourceCode);
      setOutput(result.output.split("\n"));
      result.stderr ? setIsError(true) : setIsError(false);
    } catch (error) {
      console.log(error);
      toast({
        title: "An error occurred.",
        description: error.message || "Unable to run code",
        status: "error",
        duration: 6000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <VStack
      flex="1"
      spacing={4}
      align="stretch"
      p={4}
      bg={panelBg}
      borderRadius="2xl"
      shadow="md"
      border="1px solid"
      borderColor={borderColor}
    >
      <Button
        colorScheme="green"
        alignSelf="flex-start"
        isLoading={isLoading}
        onClick={runCode}
      >
        Run Code
      </Button>

      <Box
        flex="1"
        p={3}
        border="1px solid"
        borderRadius="md"
        borderColor={isError ? "red.500" : borderColor}
        color={isError ? "red.400" : ""}
        fontFamily="monospace"
        fontSize="sm"
        overflowY="auto"
      >
        {output
          ? output.map((line, i) => <Text key={i}>{line}</Text>)
          : 'Click "Run Code" to see the output here'}
      </Box>
    </VStack>
  );
};

export default Output;
