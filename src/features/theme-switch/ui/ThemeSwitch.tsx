import { ActionIcon, Menu } from '@mantine/core';
import { THEME_OPTIONS, useThemePreference } from '../model/useThemePreference';

export function ThemeSwitch() {
  const { preference, setPreference, isPending } = useThemePreference();
  const current = THEME_OPTIONS.find((option) => option.value === preference) ?? THEME_OPTIONS[2];

  return (
    <Menu position="bottom-end" width={190} withinPortal>
      <Menu.Target>
        <ActionIcon
          variant="subtle"
          color="gray"
          size={34}
          radius="sm"
          aria-label={`Тема оформления: ${current.label}`}
          title="Тема оформления"
          loading={isPending}
        >
          <span aria-hidden="true">{current.icon}</span>
        </ActionIcon>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Label>Тема оформления</Menu.Label>
        {THEME_OPTIONS.map((option) => (
          <Menu.Item
            key={option.value}
            leftSection={<span aria-hidden="true">{option.icon}</span>}
            rightSection={preference === option.value ? '✓' : null}
            onClick={() => setPreference(option.value)}
          >
            {option.label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
