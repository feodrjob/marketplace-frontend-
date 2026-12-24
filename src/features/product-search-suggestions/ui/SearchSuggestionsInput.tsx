import { CloseButton, Combobox, Group, Text, TextInput, useCombobox } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Formatter } from '@/shared/lib';
import { useProductSuggestions } from '../model/useProductSuggestions';
import classes from './SearchSuggestionsInput.module.css';

interface SearchSuggestionsInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}

export function SearchSuggestionsInput({
  value,
  onChange,
  label = 'Поиск',
  placeholder = 'Название или описание',
  disabled = false,
}: SearchSuggestionsInputProps) {
  const navigate = useNavigate();
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });
  const [focused, setFocused] = useState(false);
  const trimmed = value.trim();
  const [debouncedQ] = useDebouncedValue(trimmed, 200);
  const suggestionsQuery = useProductSuggestions(debouncedQ, focused);
  const queries = suggestionsQuery.data?.queries ?? [];
  const products = suggestionsQuery.data?.products ?? [];
  const hasSuggestions = queries.length > 0 || products.length > 0;
  const dropdownOpen = focused && trimmed.length > 0;

  useEffect(() => {
    if (dropdownOpen) {
      combobox.openDropdown();
    } else {
      combobox.closeDropdown();
    }
  }, [dropdownOpen, combobox]);

  const handleChange = (nextValue: string) => {
    onChange(nextValue);
    if (nextValue.trim()) {
      combobox.openDropdown();
    } else {
      combobox.closeDropdown();
    }
  };

  const handleOptionSubmit = (optionValue: string) => {
    combobox.closeDropdown();

    if (optionValue.startsWith('query:')) {
      const index = Number(optionValue.slice('query:'.length));
      const suggestion = queries[index];
      if (suggestion) {
        onChange(suggestion);
      }
      return;
    }

    if (optionValue.startsWith('product:')) {
      const productId = optionValue.slice('product:'.length);
      if (productId) {
        navigate(`/product/${productId}`);
      }
    }
  };

  return (
    <Combobox store={combobox} onOptionSubmit={handleOptionSubmit} width="target">
      <Combobox.Target>
        <TextInput
          label={label}
          size="sm"
          placeholder={placeholder}
          value={value}
          disabled={disabled}
          autoComplete="off"
          rightSectionPointerEvents="all"
          rightSection={
            value ? (
              <CloseButton
                aria-label="Очистить поиск"
                onClick={() => {
                  handleChange('');
                }}
              />
            ) : null
          }
          onFocus={() => {
            setFocused(true);
            if (value.trim()) {
              combobox.openDropdown();
            }
          }}
          onBlur={() => setFocused(false)}
          onChange={(event) => handleChange(event.currentTarget.value)}
        />
      </Combobox.Target>

      <Combobox.Dropdown>
        {suggestionsQuery.isLoading ? (
          <Combobox.Empty>Загрузка подсказок…</Combobox.Empty>
        ) : suggestionsQuery.isError ? (
          <Combobox.Empty>Не удалось загрузить подсказки</Combobox.Empty>
        ) : !hasSuggestions ? (
          <Combobox.Empty>Ничего не найдено</Combobox.Empty>
        ) : null}

        {queries.length > 0 ? (
          <Combobox.Group label="Поисковые запросы">
            <Combobox.Options>
              {queries.map((suggestion, index) => (
                <Combobox.Option key={`query-${suggestion}`} value={`query:${index}`}>
                  <Group gap={8} wrap="nowrap">
                    <span aria-hidden="true">⌕</span>
                    <Text fz={13} className={classes.title}>
                      {suggestion}
                    </Text>
                  </Group>
                </Combobox.Option>
              ))}
            </Combobox.Options>
          </Combobox.Group>
        ) : null}

        {products.length > 0 ? (
          <Combobox.Group label="Товары">
            <Combobox.Options>
              {products.map((product) => (
                <Combobox.Option key={product.id} value={`product:${product.id}`}>
                  <div className={classes.option}>
                    {product.thumbnailUrl ? (
                      <img
                        src={product.thumbnailUrl}
                        alt=""
                        className={classes.thumb}
                        loading="lazy"
                      />
                    ) : (
                      <span className={classes.thumbFallback} aria-hidden="true">
                        ◻
                      </span>
                    )}
                    <div className={classes.text}>
                      <Text fz={13} fw={500} className={classes.title}>
                        {product.title}
                      </Text>
                      <Text className={classes.meta}>
                        {product.categoryName ?? product.categorySlug} ·{' '}
                        {Formatter.price(product.price)}
                      </Text>
                    </div>
                  </div>
                </Combobox.Option>
              ))}
            </Combobox.Options>
          </Combobox.Group>
        ) : null}
      </Combobox.Dropdown>
    </Combobox>
  );
}
