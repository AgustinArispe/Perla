import { useState } from 'react';
import { ExpensesPanel } from './ExpensesPanel';
export function ExpenseRegister({ locationsEnabled }: { locationsEnabled: boolean }) {
  const [month, setMonth] = useState(() =>
    new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Argentina/Buenos_Aires',
      year: 'numeric',
      month: '2-digit',
    }).format(new Date()),
  );
  return (
    <section>
      <label className="field">
        Mes de gastos
        <input
          type="month"
          value={month}
          onChange={(event) => {
            if (/^\d{4}-(0[1-9]|1[0-2])$/.test(event.target.value)) setMonth(event.target.value);
          }}
        />
      </label>
      <ExpensesPanel
        key={month}
        month={month}
        onMonth={setMonth}
        locationsEnabled={locationsEnabled}
      />
    </section>
  );
}
