import { Alert, Button, Group, Select, Stack, Text, Textarea, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { zod4Resolver } from 'mantine-form-zod-resolver';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  type ManagedProduct,
  type ManagedScope,
  type SaveManagedProductInput,
  useCreateManagedProductMutation,
  useSellerOptionsQuery,
  useUpdateManagedProductMutation,
} from '@/entities/managed-product';
import { deleteMediaSilently } from '@/entities/media';
import { useResubmitProductModerationMutation } from '@/entities/moderation';
import { getCategoryIdGroups, useCategoriesQuery } from '@/entities/product';
import {
  MAX_PRODUCT_MEDIA,
  ProductMediaField,
  type ProductMediaPreviewMeta,
} from '@/features/product-media';
import { getErrorMessage, getValidationErrors } from '@/shared/lib';
import { adminProductFormSchema, type ProductFormValues, productFormSchema } from '../model/schema';

interface ProductFormProps {
  scope: ManagedScope;
  mode: 'create' | 'edit';
  product?: ManagedProduct;
}

export function ProductForm({ scope, mode, product }: ProductFormProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = (location.state as { returnTo?: string } | null)?.returnTo;
  const isAdmin = scope === 'admin';
  const requireSeller = isAdmin && mode === 'create';
  const listPath = scope === 'seller' ? '/seller/products' : '/admin/products';
  const successPath = returnTo ?? listPath;

  const categoriesQuery = useCategoriesQuery(true);
  const sellerOptionsQuery = useSellerOptionsQuery(requireSeller);
  const createMutation = useCreateManagedProductMutation(scope);
  const updateMutation = useUpdateManagedProductMutation(scope);
  const resubmitMutation = useResubmitProductModerationMutation();

  const categoryOptions = useMemo(() => {
    const groups = categoriesQuery.data ? getCategoryIdGroups(categoriesQuery.data) : [];
    const leafIds = new Set(groups.flatMap((group) => group.items.map((item) => item.value)));

    // При редактировании категория может быть уже недоступна в публичном дереве.
    if (product && !leafIds.has(product.categoryId)) {
      return [{ value: product.categoryId, label: product.categoryName }, ...groups];
    }

    return groups;
  }, [categoriesQuery.data, product]);

  const sellerOptions = sellerOptionsQuery.data ?? [];

  const form = useForm<ProductFormValues>({
    initialValues: {
      title: product?.title ?? '',
      categoryId: product?.categoryId ?? '',
      price: product ? String(product.price) : '',
      stock: product ? String(product.stock ?? 0) : '0',
      description: product?.description ?? '',
      sellerId: '',
    },
    validate: zod4Resolver(requireSeller ? adminProductFormSchema : productFormSchema),
  });

  const isPending =
    createMutation.isPending || updateMutation.isPending || resubmitMutation.isPending;
  const [mediaBusy, setMediaBusy] = useState(false);
  const [mediaIds, setMediaIds] = useState<string[]>(() =>
    product
      ? [...product.media]
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((item) => item.mediaId)
          .slice(0, MAX_PRODUCT_MEDIA)
      : []
  );
  const mediaMeta = useMemo<Record<string, ProductMediaPreviewMeta>>(() => {
    const meta: Record<string, ProductMediaPreviewMeta> = {};
    for (const item of product?.media ?? []) {
      meta[item.mediaId] = {
        kind: item.kind,
        contentType: item.contentType,
        posterUrl: item.posterUrl,
        variants: item.variants,
      };
    }
    return meta;
  }, [product?.media]);
  const newMediaIdsRef = useRef<Set<string>>(new Set());
  const savedRef = useRef(false);

  const handleNewMediaIdsChange = useCallback((mediaIds: string[]) => {
    newMediaIdsRef.current = new Set(mediaIds);
  }, []);

  // Несохранённые загрузки удаляем из Media при уходе из формы.
  useEffect(() => {
    return () => {
      if (savedRef.current) {
        return;
      }

      for (const mediaId of newMediaIdsRef.current) {
        void deleteMediaSilently(mediaId);
      }
    };
  }, []);

  const showError = (error: unknown) => {
    const details = getValidationErrors(error);

    if (details) {
      form.setErrors(details);
      return;
    }

    notifications.show({
      color: 'red',
      title: mode === 'create' ? 'Не удалось создать товар' : 'Не удалось сохранить изменения',
      message: getErrorMessage(error, 'Попробуйте повторить позже'),
    });
  };

  const handleSubmit = form.onSubmit((values) => {
    if (mode === 'edit' && !product) {
      return;
    }

    const input: SaveManagedProductInput = {
      title: values.title.trim(),
      categoryId: values.categoryId,
      price: Number(values.price),
      stock: Number(values.stock),
      description: values.description.trim() || undefined,
      mediaIds,
      ...(requireSeller ? { sellerId: values.sellerId.trim() } : {}),
    };

    const notifySaved = (saved: ManagedProduct) => {
      const isHidden = saved.status === 'HIDDEN';

      notifications.show({
        color:
          saved.status === 'PENDING_MODERATION'
            ? 'blue'
            : isHidden || saved.status === 'REJECTED' || saved.status === 'BLOCKED'
              ? 'yellow'
              : 'green',
        title:
          saved.status === 'PENDING_MODERATION'
            ? mode === 'create'
              ? 'Товар отправлен на модерацию'
              : 'Изменения отправлены на модерацию'
            : mode === 'create'
              ? isHidden
                ? 'Товар создан, но скрыт'
                : 'Товар создан'
              : isHidden
                ? 'Изменения сохранены, товар скрыт'
                : 'Изменения сохранены',
        message:
          saved.status === 'PENDING_MODERATION'
            ? `«${saved.title}» появится в каталоге после проверки модератором.`
            : saved.status === 'BLOCKED'
              ? (saved.blockedReason ?? `«${saved.title}» заблокирован администратором.`)
              : saved.status === 'REJECTED'
                ? (saved.moderationComment ??
                  `«${saved.title}» отклонён модератором. Исправьте замечания и отправьте на повторную проверку.`)
                : isHidden
                  ? saved.stock === 0
                    ? `«${saved.title}» сохранён со статусом «Скрыт»: остаток на складе 0 шт. Укажите остаток и опубликуйте товар.`
                    : `«${saved.title}» сохранён со статусом «Скрыт» и не показан в каталоге, пока вы его не опубликуете.`
                  : mode === 'create'
                    ? `«${saved.title}» опубликован в каталоге.`
                    : `«${saved.title}» обновлён.`,
      });
      navigate(successPath);
    };

    const options = {
      onSuccess: (saved: ManagedProduct) => {
        savedRef.current = true;
        const shouldResubmit =
          scope === 'seller' &&
          mode === 'edit' &&
          product?.status === 'REJECTED' &&
          saved.status === 'REJECTED';

        if (shouldResubmit) {
          resubmitMutation.mutate(
            { productId: saved.id },
            {
              onSuccess: () => {
                notifications.show({
                  color: 'blue',
                  title: 'Товар отправлен на повторную модерацию',
                  message: `«${saved.title}» снова ожидает проверки модератора.`,
                });
                navigate(successPath);
              },
              onError: (error) => {
                notifications.show({
                  color: 'yellow',
                  title: 'Изменения сохранены, но отправить на модерацию не удалось',
                  message: getErrorMessage(
                    error,
                    'Попробуйте отправить товар на модерацию из списка товаров.'
                  ),
                });
                navigate(successPath);
              },
            }
          );
          return;
        }

        notifySaved(saved);
      },
      onError: showError,
    };

    if (mode === 'create') {
      createMutation.mutate(input, options);
    } else if (product) {
      updateMutation.mutate({ id: product.id, data: input }, options);
    }
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap="md">
        {categoriesQuery.isError ? (
          <Alert color="red" radius="sm">
            <Group justify="space-between" align="center" gap="sm">
              <Text fz={13}>
                {getErrorMessage(categoriesQuery.error, 'Не удалось загрузить категории')}
              </Text>
              <Button
                variant="default"
                size="xs"
                h={44}
                onClick={() => void categoriesQuery.refetch()}
              >
                Повторить
              </Button>
            </Group>
          </Alert>
        ) : null}

        <TextInput
          label="Название"
          required
          maxLength={255}
          placeholder="Например, беспроводные наушники"
          key={form.key('title')}
          {...form.getInputProps('title')}
        />

        <Select
          label="Категория"
          required
          searchable
          allowDeselect={false}
          disabled={categoriesQuery.isLoading}
          placeholder={categoriesQuery.isLoading ? 'Загрузка категорий…' : 'Выберите категорию'}
          nothingFoundMessage="Категории не найдены"
          data={categoryOptions}
          key={form.key('categoryId')}
          {...form.getInputProps('categoryId')}
        />

        <TextInput
          label="Цена, ₽"
          required
          inputMode="numeric"
          description="Целое число рублей, больше 0"
          placeholder="4990"
          key={form.key('price')}
          {...form.getInputProps('price')}
          onChange={(event) =>
            form.setFieldValue('price', event.currentTarget.value.replace(/\D/g, ''))
          }
        />

        <TextInput
          label="Остаток на складе, шт."
          required
          inputMode="numeric"
          description="Сколько единиц товара доступно для покупки. Покупатели не смогут заказать больше."
          placeholder="0"
          key={form.key('stock')}
          {...form.getInputProps('stock')}
          onChange={(event) =>
            form.setFieldValue('stock', event.currentTarget.value.replace(/\D/g, ''))
          }
        />

        <Textarea
          label="Описание"
          minRows={4}
          autosize
          placeholder="Что важно знать покупателю"
          key={form.key('description')}
          {...form.getInputProps('description')}
        />

        {requireSeller ? (
          sellerOptions.length > 0 ? (
            <Select
              label="Продавец"
              required
              searchable
              allowDeselect={false}
              disabled={sellerOptionsQuery.isLoading}
              placeholder="Выберите продавца"
              description="Товар будет опубликован от имени выбранного магазина."
              data={sellerOptions}
              key={form.key('sellerId')}
              {...form.getInputProps('sellerId')}
            />
          ) : (
            <TextInput
              label="ID продавца"
              required
              placeholder="UUID продавца"
              description="Не удалось загрузить список продавцов. Укажите ID продавца вручную."
              disabled={sellerOptionsQuery.isLoading}
              key={form.key('sellerId')}
              {...form.getInputProps('sellerId')}
            />
          )
        ) : null}

        {isAdmin && mode === 'edit' && product ? (
          <TextInput
            label="Продавец"
            value={product.companyName ?? product.sellerId}
            disabled
            description="Продавец не меняется при редактировании."
          />
        ) : null}

        <ProductMediaField
          value={mediaIds}
          onChange={setMediaIds}
          mediaMeta={mediaMeta}
          onNewMediaIdsChange={handleNewMediaIdsChange}
          onBusyChange={setMediaBusy}
          disabled={isPending}
        />

        <Group justify="flex-end" gap="sm">
          <Button component={Link} to={successPath} variant="default" h={44}>
            Отмена
          </Button>
          <Button type="submit" color="brandBlue" h={44} loading={isPending} disabled={mediaBusy}>
            {mode === 'create' ? 'Создать товар' : 'Сохранить изменения'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
