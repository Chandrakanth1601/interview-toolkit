import { useRef, useState } from "react";
import {
  Box,
  HStack,
  VStack,
  Button,
  useColorMode,
  useColorModeValue,
  Flex,
  Heading,
} from "@chakra-ui/react";
import { Editor } from "@monaco-editor/react";
import { useNavigate } from "react-router-dom";
import LanguageSelector from "./LanguageSelector";
import { CODE_SNIPPETS } from "../constants";
import Output from "./Output";

const CodeEditor = () => {
  const editorRef = useRef();
  const [value, setValue] = useState("");
  const [language, setLanguage] = useState("javascript");
  const navigate = useNavigate();
  const { colorMode, toggleColorMode } = useColorMode();

  const bgColor = useColorModeValue("gray.100", "#1a202c");
  const panelBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.300", "gray.600");

  const onMount = (editor) => {
    editorRef.current = editor;
    editor.focus();
  };

  const onSelect = (language) => {
    setLanguage(language);
    setValue(CODE_SNIPPETS[language]);
  };

  return (
    <Flex direction="column" p={4} bg={bgColor} minH="100vh">
      <Flex justify="space-between" align="center" mb={4}>
        <Button colorScheme="blue" onClick={() => navigate("/")}>
          ← Back to Home
        </Button>
        <Heading size="md">Code Playground</Heading>
        <Button onClick={toggleColorMode}>
          {colorMode === "light" ? "🌙 Dark" : "☀️ Light"}
        </Button>
      </Flex>

      <HStack spacing={6} align="stretch" flex="1">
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
          <LanguageSelector language={language} onSelect={onSelect} />
          <Editor
            options={{
              minimap: { enabled: false },
              fontSize: 14,
            }}
            height="100%"
            theme={colorMode === "light" ? "vs-light" : "vs-dark"}
            language={language}
            defaultValue={CODE_SNIPPETS[language]}
            onMount={onMount}
            value={value}
            onChange={(value) => setValue(value)}
          />
        </VStack>

        <Output editorRef={editorRef} language={language} />
      </HStack>
    </Flex>
  );
};

export default CodeEditor;
