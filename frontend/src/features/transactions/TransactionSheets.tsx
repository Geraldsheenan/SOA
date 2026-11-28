// Sheet transaksi global — bisa dibuka dari navigasi, dashboard, atau riwayat.
import { useAppState } from '../../lib/appState';
import { TransactionDetailSheet } from './TransactionDetailSheet';
import { TransactionFormSheet } from './TransactionFormSheet';

export function TransactionSheets() {
  const { sheet, closeSheet, openEdit } = useAppState();
  return (
    <>
      <TransactionFormSheet
        open={sheet.kind === 'add' || sheet.kind === 'edit'}
        editing={sheet.kind === 'edit' ? sheet.tx : undefined}
        onClose={closeSheet}
      />
      <TransactionDetailSheet
        tx={sheet.kind === 'detail' ? sheet.tx : undefined}
        onClose={closeSheet}
        onEdit={openEdit}
      />
    </>
  );
}
