import { Anchor, Button, Group, Paper, Select, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  OPERATION_TYPE_LABELS,
  useWalletQuery,
  useWalletTransactionsQuery,
} from '@/entities/wallet';
import { TopUpWalletModal } from '@/features/top-up-wallet';
import { Formatter, getErrorMessage } from '@/shared/lib';
import { ListPagination, PageBackLink } from '@/shared/ui';
import classes from './WalletPage.module.css';

const PAGE_SIZE = 10;
const SKELETON_KEYS = ['tx-1', 'tx-2', 'tx-3', 'tx-4', 'tx-5'];
const TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'Все операции' },
  ...Object.entries(OPERATION_TYPE_LABELS).map(([value, label]) => ({ value, label })),
];

export function WalletPage() {
  const [page, setPage] = useState(0);
  const [operationType, setOperationType] = useState('');
  const [topUpOpened, setTopUpOpened] = useState(false);

  const walletQuery = useWalletQuery();
  const transactionsQuery = useWalletTransactionsQuery({
    page,
    size: PAGE_SIZE,
    ...(operationType ? { 'f[operationType]': operationType } : {}),
  });

  const transactions = transactionsQuery.data;
  const wallet = walletQuery.data;

  return (
    <Stack gap={20}>
      <PageBackLink to="/profile">← Профиль</PageBackLink>

      <div>
        <Title order={1} fz={22} fw={600}>
          Кошелёк
        </Title>
        <Text fz={13} c="dimmed" mt={4}>
          Бонусы для оплаты заказов.
        </Text>
      </div>

      <Paper p="lg" radius="sm" withBorder>
        <div className={classes.heading}>
          <div>
            <Text fz={13} c="dimmed">
              Баланс
            </Text>
            {walletQuery.isLoading ? (
              <Skeleton height={34} width={180} mt={4} />
            ) : walletQuery.isError ? (
              <Stack gap={6} mt={4}>
                <Text fz={14} c="dimmed">
                  {getErrorMessage(walletQuery.error, 'Не удалось загрузить баланс')}
                </Text>
                <Button
                  variant="default"
                  h={44}
                  w="fit-content"
                  loading={walletQuery.isFetching}
                  onClick={() => void walletQuery.refetch()}
                >
                  Повторить
                </Button>
              </Stack>
            ) : wallet ? (
              <div className={classes.balance}>{Formatter.bonuses(wallet.balance)}</div>
            ) : null}
          </div>

          <Button color="brandBlue" h={44} radius="sm" onClick={() => setTopUpOpened(true)}>
            Пополнить
          </Button>
        </div>
      </Paper>

      <Stack gap="sm">
        <Group justify="space-between" align="flex-end" gap="sm" wrap="wrap">
          <Title order={2} fz={18} fw={600}>
            История операций
          </Title>
        </Group>

        <div className={classes.filter}>
          <Select
            label="Тип операции"
            data={TYPE_OPTIONS}
            value={operationType}
            allowDeselect={false}
            onChange={(value) => {
              setOperationType(value ?? '');
              setPage(0);
            }}
          />
        </div>

        {transactionsQuery.isLoading ? (
          <Stack gap="sm">
            {SKELETON_KEYS.map((key) => (
              <Skeleton key={key} height={76} radius="sm" />
            ))}
          </Stack>
        ) : transactionsQuery.isError ? (
          <Paper p="lg" radius="sm" withBorder ta="center">
            <Stack align="center" gap="sm">
              <Text fz={14} c="dimmed">
                {getErrorMessage(transactionsQuery.error, 'Не удалось загрузить операции')}
              </Text>
              <Button
                variant="default"
                h={44}
                loading={transactionsQuery.isFetching}
                onClick={() => void transactionsQuery.refetch()}
              >
                Повторить
              </Button>
            </Stack>
          </Paper>
        ) : !transactions || transactions.items.length === 0 ? (
          <Paper p="lg" radius="sm" withBorder ta="center">
            <Stack align="center" gap="sm">
              <Text fz={14} c="dimmed">
                {operationType
                  ? 'По выбранному типу операций записей нет.'
                  : 'Операций пока нет. Пополните кошелёк или оплатите заказ бонусами.'}
              </Text>
              {operationType ? (
                <Button
                  variant="default"
                  h={44}
                  onClick={() => {
                    setOperationType('');
                    setPage(0);
                  }}
                >
                  Показать все операции
                </Button>
              ) : null}
            </Stack>
          </Paper>
        ) : (
          <>
            <Stack gap="sm">
              {transactions.items.map((transaction) => (
                <Paper key={transaction.id} p="md" radius="sm" withBorder>
                  <div className={classes.transaction}>
                    <div className={classes.transactionInfo}>
                      <Text fz={14} fw={600}>
                        {OPERATION_TYPE_LABELS[transaction.operationType]}
                      </Text>
                      <Text fz={12} c="dimmed">
                        {Formatter.dateTime(transaction.createdAt)}
                      </Text>
                      {transaction.reason ? (
                        <Text className={classes.reason}>{transaction.reason}</Text>
                      ) : null}
                      {transaction.orderId ? (
                        <Anchor component={Link} to={`/orders/${transaction.orderId}`} fz={13}>
                          Открыть заказ
                        </Anchor>
                      ) : null}
                    </div>
                    <span
                      className={classes.amount}
                      style={{
                        color:
                          transaction.amount < 0
                            ? 'var(--mantine-color-red-7)'
                            : 'var(--mantine-color-green-8)',
                      }}
                    >
                      {Formatter.signedBonuses(transaction.amount)}
                    </span>
                  </div>
                </Paper>
              ))}
            </Stack>

            <ListPagination
              page={transactions.page}
              size={transactions.size}
              total={transactions.total}
              onPageChange={setPage}
            />
          </>
        )}
      </Stack>

      <TopUpWalletModal opened={topUpOpened} onClose={() => setTopUpOpened(false)} />
    </Stack>
  );
}

export default WalletPage;
