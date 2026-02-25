import {
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  IconButton,
  Spinner,
} from "@chakra-ui/react";
import { CloseIcon, SearchIcon } from "@chakra-ui/icons";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  isLoading?: boolean;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChange,
  onClear,
  isLoading = false,
  placeholder = "Search by name, major, or GPA...",
}: SearchBarProps) {
  return (
    <InputGroup size="md">
      <InputLeftElement pointerEvents="none">
        <SearchIcon color="gray.400" />
      </InputLeftElement>

      <Input
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        bg="white"
        borderColor="gray.300"
        _placeholder={{ color: "gray.500" }}
      />

      <InputRightElement>
        {isLoading ? (
          <Spinner size="sm" color="blue.500" />
        ) : (
          value && (
            <IconButton
              aria-label="Clear search"
              variant="ghost"
              size="sm"
              icon={<CloseIcon boxSize={2.5} />}
              onClick={onClear}
            />
          )
        )}
      </InputRightElement>
    </InputGroup>
  );
}
