import {
  Box,
  Button,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { LANGUAGE_VERSIONS } from "../constants";
import { LuChevronDown } from "react-icons/lu";

const languages = Object.entries(LANGUAGE_VERSIONS);
const ACTIVE_COLOR = "blue.400";

const LanguageSelector = ({ language, onSelect }) => {
  const menuBg = useColorModeValue("white", "gray.800");
  const menuHover = useColorModeValue("gray.100", "gray.700");
  const borderColor = useColorModeValue("gray.300", "gray.600");

  return (
    <Box>
      <Text mb={2} fontSize="md" fontWeight="medium">
        Language
      </Text>
      <Menu isLazy>
        <MenuButton
          as={Button}
          rightIcon={<LuChevronDown />}
          variant="outline"
          border="1px solid"
          borderColor={borderColor}
          _hover={{ bg: menuHover }}
        >
          {language}
        </MenuButton>
        <MenuList bg={menuBg} border="1px solid" borderColor={borderColor}>
          {languages.map(([lang, version]) => (
            <MenuItem
              key={lang}
              color={lang === language ? ACTIVE_COLOR : ""}
              bg={lang === language ? menuHover : "transparent"}
              _hover={{
                color: ACTIVE_COLOR,
                bg: menuHover,
              }}
              onClick={() => onSelect(lang)}
            >
              {lang}
              &nbsp;
              <Text as="span" color="gray.500" fontSize="sm">
                ({version})
              </Text>
            </MenuItem>
          ))}
        </MenuList>
      </Menu>
    </Box>
  );
};

export default LanguageSelector;
