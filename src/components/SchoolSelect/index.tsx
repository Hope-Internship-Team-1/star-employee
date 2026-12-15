import { useEffect, useMemo, useState } from 'react';
import { Select } from 'antd';
import InstitutionLogo from '../InstitutionLogo';
import { useMessages } from '../../i18n';
import { listInstitutionNames, matchesInstitution } from '../../services/institutions';
import type { InstitutionName } from '../../services/institutions';

interface SchoolSelectProps {
  value?: string;
  onChange?: (value: string) => void;
}

export default function SchoolSelect({ value, onChange }: SchoolSelectProps) {
  const t = useMessages();
  const [names, setNames] = useState<InstitutionName[] | null>(null);

  useEffect(() => {
    let active = true;
    listInstitutionNames()
      .catch(() => [])
      .then((items) => {
        if (active) setNames(items);
      });
    return () => {
      active = false;
    };
  }, []);

  const byName = useMemo(() => {
    const map = new Map<string, InstitutionName>();
    for (const item of names ?? []) {
      map.set(item.name, item);
    }
    return map;
  }, [names]);

  const options = useMemo(
    () =>
      (names ?? []).map((item) => ({
        value: item.name,
        label: item.name,
        item,
      })),
    [names],
  );

  return (
    <Select
      showSearch
      allowClear
      value={value || undefined}
      onChange={(next) => onChange?.(next ?? '')}
      loading={names === null}
      placeholder={t.resume.schoolPlaceholder}
      options={options}
      filterOption={(input, option) => (option ? matchesInstitution(option.item, input) : false)}
      optionRender={(option) => (
        <span className="flex items-center gap-grid-2">
          <InstitutionLogo institution={option.data.item} size="xs" />
          <span className="min-w-0 truncate">{option.data.item.name}</span>
          {option.data.item.short_name && (
            <span className="ml-auto shrink-0 font-mono text-meta-sm text-text-secondary">
              {option.data.item.short_name}
            </span>
          )}
        </span>
      )}
      labelRender={({ value: selectedValue, label }) => {
        const text = String(selectedValue ?? label ?? '');
        if (!text) return null;
        const matched = byName.get(text) ?? { name: text };
        return (
          <span className="inline-flex min-w-0 items-center gap-grid-2">
            <InstitutionLogo institution={matched} size="xs" />
            <span className="truncate">{matched.name}</span>
          </span>
        );
      }}
    />
  );
}
