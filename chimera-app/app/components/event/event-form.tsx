import * as React from 'react'
import { useFetcher } from 'react-router'
import { useTranslation } from 'react-i18next'
import { toDate } from 'date-fns'
import {
  useForm,
  getFormProps,
  FieldMetadata,
  useInputControl,
} from '@conform-to/react'
import { parseWithZod, getZodConstraint } from '@conform-to/zod/v4'
import { Matcher } from 'react-day-picker'
import { Button } from '~/components/ui/button-base'
import { Checkbox } from '~/components/ui/checkbox'
import { EVENT_URL } from '~/constants'
import {
  FormItemGroup,
  FormItem,
  FormLabel,
  FormMessage,
  FormFooter,
} from '~/components/lib/form'
import { Required } from '~/components/lib/required'
import { InputConform } from '~/components/lib/conform/input'
import { TextareaConform } from '~/components/lib/conform/textarea'
import { DateTimePicker } from '~/components/lib/date-time-picker'
import { EventDeleteButton } from './event-delete-button'
import { Event, EventSchema, EventSchemaType } from '~/types/events'

export interface EventFormProps {
  event: Event | undefined
  returnUrl: string
  onSubmitSuccess?: () => void
}

export function EventForm({
  event,
  returnUrl,
  onSubmitSuccess,
}: EventFormProps) {
  const { t } = useTranslation()
  const fetcher = useFetcher<{ success?: boolean }>()

  React.useEffect(() => {
    if (fetcher.data?.success) onSubmitSuccess?.()
  }, [fetcher.data, onSubmitSuccess])

  const isNewEvent = isNew(event)
  const action = isNewEvent ? EVENT_URL : `${EVENT_URL}/${event.id}`
  const formId = isNewEvent ? 'event-form-new' : `event-form-${event.id}`
  const defaultValue = event

  const [form, fields] = useForm<EventSchemaType>({
    id: formId,
    defaultValue: defaultValue,
    constraint: getZodConstraint(EventSchema),
    onValidate: ({ formData }) => {
      return parseWithZod(formData, { schema: EventSchema })
    },
    shouldRevalidate: 'onInput',
  })

  const startDateControl = useInputControl(fields.startDate)
  const endDateControl = useInputControl(fields.endDate)
  const allDayControl = useInputControl(fields.allDay)

  const handleCheckedChangeAllDay = React.useCallback(
    (checked: boolean) => {
      allDayControl.change(checked ? 'on' : '')

      if (!checked) return
      if (fields.startDate.value) {
        const startDate = toDate(fields.startDate.value)
        startDate.setHours(9, 0) // デフォルトは9:00
        startDateControl.change(startDate.toISOString())
      }
      if (fields.endDate.value) {
        const endDate = toDate(fields.endDate.value)
        endDate.setHours(9, 0)
        endDateControl.change(new Date(endDate).toISOString())
      }
    },
    [
      allDayControl,
      startDateControl,
      endDateControl,
      fields.startDate,
      fields.endDate,
    ],
  )

  const startDate = startDateControl.value
    ? new Date(startDateControl.value)
    : undefined
  const endDate = endDateControl.value
    ? new Date(endDateControl.value)
    : undefined
  const endDateDisabled = startDate ? { before: startDate } : undefined

  return (
    <fetcher.Form method="post" {...getFormProps(form)} action={action}>
      <FormItemGroup>
        <FormItem>
          <FormLabel htmlFor={fields.title.id}>
            {t('event.model.title')}
            <Required />
          </FormLabel>
          <InputConform meta={fields.title} type="text" />
          <FormMessage message={fields.title.errors} />
        </FormItem>
        <FormItem>
          <div className="flex flex-row space-x-6">
            <div className="basis-1/2">
              <DateTimePickerField
                label={t('event.model.start')}
                required={true}
                fieldMeta={fields.startDate}
                selectedDate={startDate}
                defaultMonth={startDate}
                allDay={fields.allDay.value === 'on'}
                handleChangeDate={(date) => {
                  startDateControl.change(date?.toISOString() || '')
                }}
              />
            </div>
            <div className="basis-1/2">
              <DateTimePickerField
                label={t('event.model.end')}
                required={false}
                fieldMeta={fields.endDate}
                selectedDate={endDate}
                defaultMonth={endDate || startDate || new Date()}
                allDay={fields.allDay.value === 'on'}
                handleChangeDate={(date) => {
                  endDateControl.change(date?.toISOString() || '')
                }}
                disabled={endDateDisabled}
              />
            </div>
          </div>
          <div className="flex items-center">
            <Checkbox
              id={fields.allDay.id}
              checked={fields.allDay.value === 'on'}
              onCheckedChange={handleCheckedChangeAllDay}
              name={fields.allDay.id}
            />
            <FormLabel htmlFor={fields.allDay.id} className="ml-2">
              {t('event.model.all_day')}
            </FormLabel>
          </div>
          <FormMessage message={fields.allDay.errors} />
        </FormItem>
        <FormItem>
          <FormLabel htmlFor={fields.memo.id}>
            {t('event.model.memo')}
          </FormLabel>
          <TextareaConform
            meta={fields.memo}
            className="resize-none"
            rows={4}
          />
          <FormMessage message={fields.memo.errors} />
        </FormItem>
        <FormItem>
          <FormLabel htmlFor={fields.location.id}>
            {t('event.model.location')}
          </FormLabel>
          <InputConform meta={fields.location} type="text" />
          <FormMessage message={fields.location.errors} />
        </FormItem>
        <input type="hidden" name="returnUrl" value={returnUrl} />
        <FormFooter className="sm:justify-between">
          <div>
            {event?.id && (
              <EventDeleteButton
                event={event}
                returnUrl={returnUrl}
                onDeleteSuccess={onSubmitSuccess}
              />
            )}
          </div>
          <Button type="submit" disabled={fetcher.state !== 'idle'}>
            {t('common.message.save')}
          </Button>
        </FormFooter>
      </FormItemGroup>
    </fetcher.Form>
  )
}

interface DateTimePickerFieldProps {
  label: string
  required: boolean
  fieldMeta: FieldMetadata<Date | undefined>
  selectedDate: Date | undefined
  defaultMonth: Date | undefined
  allDay: boolean
  handleChangeDate: (date: Date | undefined) => void
  disabled?: Matcher
}

function DateTimePickerField({
  label,
  required,
  fieldMeta,
  selectedDate,
  defaultMonth,
  allDay,
  handleChangeDate,
  disabled,
}: DateTimePickerFieldProps) {
  return (
    <FormItem>
      <FormLabel htmlFor={fieldMeta.id}>
        {label}
        {required && <Required />}
      </FormLabel>
      <DateTimePicker
        triggerId={fieldMeta.id}
        selectedDate={selectedDate}
        defaultMonth={defaultMonth}
        allDay={allDay}
        defaultAllDay={true}
        includeAllDayComponent={false}
        onChangeDate={handleChangeDate}
        disabled={disabled}
      />
      <FormMessage message={fieldMeta.errors} />
    </FormItem>
  )
}

// 新規作成時であってもeventに初期値を埋めて送られてくるため、idがあるかどうかで判定
function isNew(event: Event | undefined): event is undefined {
  return !event?.id
}
