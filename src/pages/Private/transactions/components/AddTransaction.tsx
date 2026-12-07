import { useMutation, useQuery } from "@tanstack/react-query"
import { createTransaction, updateTransaction } from "../../../../core/transactions/services/transactionApi"
import { Controller, useForm, type FieldError, type SubmitHandler } from "react-hook-form";
import { UserTransactionFormValueEmptyValue, UserTransactionSchema, type UserTransactionFormValues } from "../../../../models/shemas/user-transaction.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import type { AxiosError } from "axios";
import { Alert, CheckboxForm, InputForm, RadioGroupForm, SelectForm, TextAreaForm } from "../../../../components";
import { useEffect, useState } from "react";
import { getAllCategories } from "../../../../core/Category/services/categoryApi";
import { TransactionType } from "../../../../core/Category/types/category.types";
import type { TransactionResponse } from "../../../../core/transactions/types/transaction.types";
import { useModalContext } from "../../../../components/Modal/context";
import { useI18n } from "../../../../core/i18n/useI18n";

interface Props {
    data: TransactionResponse | null,
    isDuplicate?: boolean,
    onSuccess: () => void
}

export const AddTransaction = ({ data, isDuplicate = false, onSuccess }: Props) => {
    const { setIsOpen } = useModalContext()
    const [errorMsg, setErrorMsg] = useState<string[]>([]);
    const { t } = useI18n();

    const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm({
        resolver: zodResolver(UserTransactionSchema),
        defaultValues: data ? {
            amount: data.amount,
            date: data.date,
            description: data.description,
            transactionTypeId: data.transactionTypeId,
            categoryId: data.categoryId,
            isRecurring: data.isRecurring ?? false,
            recurrenceFrequency: data.recurrenceFrequency ?? null,
        } : UserTransactionFormValueEmptyValue
    })

    const selectedTransactionType = watch("transactionTypeId");
    const selectedCategoryId = watch("categoryId");
    const isRecurring = watch("isRecurring");

    const { data: categories, isFetched: isCategoriesFetched } = useQuery({
        queryKey: ["allCategories", selectedTransactionType],
        queryFn: () => getAllCategories(
            selectedTransactionType > 0 ? selectedTransactionType as TransactionType : undefined,
        ),
    })

    useEffect(() => {
        if (!isCategoriesFetched) {
            return;
        }

        if (!selectedCategoryId || selectedCategoryId <= 0) {
            return;
        }

        const isValidCategory = categories?.some((category) => category.id === selectedCategoryId) ?? false;
        if (!isValidCategory) {
            setValue("categoryId", 0, { shouldValidate: true });
        }
    }, [categories, isCategoriesFetched, selectedCategoryId, setValue]);

    const { mutate, isPending } = useMutation({
        mutationFn: createTransaction,
        onSuccess: () => {
            onSuccess()
        }
    });

    const { mutate: updateMutate, isPending: updateIsPending } = useMutation({
        mutationFn: updateTransaction,
        onSuccess: () => {
            onSuccess()
        }
    });

    const onSubmit: SubmitHandler<UserTransactionFormValues> = (formData) => {
        if (data?.id && !isDuplicate) {
            updateMutate({
                id: data.id,
                amount: formData.amount,
                date: formData.date,
                description: formData.description,
                transactionTypeId: formData.transactionTypeId,
                categoryId: formData.categoryId,
                isRecurring: formData.isRecurring,
                recurrenceFrequency: formData.isRecurring ? formData.recurrenceFrequency : null,
            }, {
                onError: (error) => {
                    const axiosError = error as AxiosError;
                    if (axiosError.response?.status === 400) {
                        setErrorMsg(extractValidationErrors(axiosError));
                    } else {
                        setErrorMsg(['Ha ocurrido un error inesperado al guardar el registro']);
                    }
                }
            });
            return;
        } else {
            mutate({
                ...formData,
                recurrenceFrequency: formData.isRecurring ? formData.recurrenceFrequency : null,
            }, {
                onError: (error) => {
                    const axiosError = error as AxiosError;
                    if (axiosError.response?.status === 400) {
                        setErrorMsg(extractValidationErrors(axiosError));
                    } else {
                        setErrorMsg(['Ha ocurrido un error inesperado al guardar el registro']);
                    }
                }
            });
        }
    }

    type ErrorResponse = {
        errors?: Record<string, string[]>;
    };

    const extractValidationErrors = (error: AxiosError): string[] => {
        const responseData = error.response?.data as ErrorResponse;
        if (responseData?.errors && typeof responseData.errors === 'object') {
            return Object.values(responseData.errors).flat();
        }
        return ['Ha ocurrido un error inesperado al guardar el registro'];
    };

    const handlerCancel = () => {
        setIsOpen(false)
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-4">
                <RadioGroupForm
                    name="transactionTypeId"
                    control={control}
                    label={t('add_tx_type')}
                    options={[
                        { value: 1, label: t('tx_type_income') },
                        { value: 2, label: t('tx_type_expense') }
                    ]}
                    error={errors.transactionTypeId}
                />
            </div>

            <div className="mb-4">
                <label htmlFor="amount" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">{t('add_tx_amount')}</label>
                <div className="flex items-center rounded-xl border border-[#cedbd4] bg-[#fcfffd] px-3 focus-within:ring-4 focus-within:ring-[var(--ring)]">
                    <span className="text-sm font-semibold text-gray-500">$</span>
                    <InputForm name='amount' control={control} type='number' placeholder='0.00'
                        className="amount-input w-full border-0 bg-transparent py-2.5 pl-2 pr-0 text-gray-900 tabular-nums focus:outline-none" />
                </div>
                {errors.amount && (
                    <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
                )}
            </div>

            <div className="mb-4">
                <label htmlFor="date" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">{t('add_tx_date')}</label>
                <InputForm name='date' control={control} type='date' error={errors.date as FieldError}
                    className="field-modern" />
            </div>

            <div className="mb-4">
                <CheckboxForm
                    name="isRecurring"
                    control={control}
                    label={t('add_tx_recurring')}
                    variant="switch"
                />
                {isRecurring && (
                    <div className="mt-3">
                        <label htmlFor="recurrenceFrequency" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                            {t('add_tx_frequency')}
                        </label>
                        <Controller
                            name="recurrenceFrequency"
                            control={control}
                            render={({ field }) => (
                                <select
                                    id="recurrenceFrequency"
                                    name={field.name}
                                    ref={field.ref}
                                    onBlur={field.onBlur}
                                    value={field.value ?? ""}
                                    onChange={(event) => field.onChange(event.target.value ? Number(event.target.value) : null)}
                                    className="select-modern"
                                >
                                    <option value="">{t('add_tx_select_frequency')}</option>
                                    <option value={1}>{t('tx_recurrence_weekly')}</option>
                                    <option value={2}>{t('tx_recurrence_biweekly')}</option>
                                    <option value={3}>{t('tx_recurrence_monthly')}</option>
                                    <option value={4}>{t('tx_recurrence_yearly')}</option>
                                </select>
                            )}
                        />
                        {errors.recurrenceFrequency && (
                            <p className="mt-1 text-sm text-red-600">{errors.recurrenceFrequency.message}</p>
                        )}
                    </div>
                )}
            </div>

            <div className="mb-4">
                <label htmlFor="category" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">{t('add_tx_category')}</label>
                <SelectForm name='categoryId' control={control} error={errors.categoryId}
                    className="select-modern"
                    placeholder={selectedTransactionType > 0 ? t('add_tx_select_category') : t('add_tx_select_type_first')}
                    options={categories?.map(category => ({
                        id: category.id,
                        label: category.name
                    })) ?? []} />
            </div>

            <div className="mb-6">
                <label htmlFor="comment" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">{t('add_tx_comment')}</label>
                <TextAreaForm name='description' control={control} error={errors.description}
                    className="textarea-modern"
                    placeholder={t('add_tx_comment_placeholder')} />
            </div>

            {errorMsg.length > 0 && (
                <Alert
                    type='error'
                    className='mt-2 mb-4'
                    onClose={() => setErrorMsg([])}
                    message=""
                    templateMessage={
                        <ul className="list-disc list-inside">
                            {errorMsg.map((msg, idx) => (
                                <li key={idx}>{msg}</li>
                            ))}
                        </ul>
                    }
                />
            )}

            <div className="flex justify-end space-x-3">
                <button type="button" onClick={handlerCancel} className="btn-modern btn-secondary" id="cancel-add-btn">
                    {t('add_tx_cancel')}
                </button>
                <button type="submit" className="btn-modern btn-primary">
                    {isPending || updateIsPending ? t('add_tx_saving') : t('add_tx_save')}
                </button>
            </div>
        </form>
    )
}