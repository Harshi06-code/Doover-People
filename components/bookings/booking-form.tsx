'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { bookingSchema, type BookingFormValues } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface BookingFormProps {
  clients: Array<{ id: string; name: string }>;
  services: Array<{ id: string; name: string; durationMinutes: number; price: number }>; 
  onSuccess: () => void;
  initialValues?: any;
  bookingId?: string;
}

export function BookingForm({ clients, services, onSuccess, initialValues, bookingId }: BookingFormProps) {
  const [appointmentTime, setAppointmentTime] = useState('08:30');
  const [previewTotal, setPreviewTotal] = useState(0);

  const {
    register,
    control,
    watch,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      clientId: '',
      bookingDate: new Date().toISOString().slice(0, 10),
      eventDate: new Date().toISOString().slice(0, 10),
      readyTime: '10:00',
      appointmentTime: '08:30',
      guestCount: 1,
      serviceIds: [],
      locationType: 'STUDIO',
      workLocation: '',
      travelCharge: 0,
      pickupStatus: 'NONE',
      notes: '',
      totalAmount: 0,
      paidAmount: 0,
      guests: [{ name: '', contactNumber: '', whatsappNumber: '', services: [] }],
    },
  });

  useEffect(() => {
    if (initialValues) {
      // Map possible Decimal and Date fields to primitives
      const mapped = {
        ...initialValues,
        bookingDate: initialValues.bookingDate ? new Date(initialValues.bookingDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        eventDate: initialValues.eventDate ? new Date(initialValues.eventDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        readyTime: initialValues.readyTime ? new Date(initialValues.readyTime).toISOString().slice(11, 16) : '10:00',
        appointmentTime: initialValues.appointmentTime ? new Date(initialValues.appointmentTime).toISOString().slice(11, 16) : '08:30',
        serviceIds: (initialValues.services || []).map((s: any) => s.serviceId),
        totalAmount: Number(initialValues.totalAmount || 0),
        paidAmount: Number(initialValues.paidAmount || 0),
        travelCharge: Number(initialValues.travelCharge || 0),
        guests: (initialValues.guests || []).map((g: any) => ({
          name: g.name,
          contactNumber: g.contactNumber,
          whatsappNumber: g.whatsappNumber,
          services: (g.services || []).map((gs: any) => gs.serviceId),
        })),
      };
      reset(mapped);
    }
  }, [initialValues, reset]);

  const watchClientId = watch('clientId');
  const watchServiceIds = watch('serviceIds');
  const watchEventDate = watch('eventDate');
  const watchReadyTime = watch('readyTime');
  const watchGuestCount = watch('guestCount');
  const watchLocationType = watch('locationType');
  const watchTravelCharge = watch('travelCharge');
  const watchedServiceIds = Array.isArray(watchServiceIds) ? watchServiceIds : [];
  const safeNumber = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0);

  const guestFields = useFieldArray({ control, name: 'guests' });

  const selectedServices = useMemo(
    () => services.filter((service) => watchedServiceIds.includes(service.id)),
    [services, watchedServiceIds]
  );

  useEffect(() => {
    const selectedClient = clients.find((client) => client.id === watchClientId);
    if (selectedClient && watchGuestCount === 1) {
      setValue('guests', [
        {
          name: selectedClient.name,
          contactNumber: '',
          whatsappNumber: '',
          services: [],
        },
      ]);
    }
  }, [watchClientId, watchGuestCount, clients, setValue]);

  useEffect(() => {
    const totalMinutes = selectedServices.reduce((sum, service) => sum + service.durationMinutes, 0);
    if (watchEventDate && watchReadyTime) {
      const ready = new Date(`${watchEventDate}T${watchReadyTime}`);
      const appointment = new Date(ready);
      appointment.setMinutes(appointment.getMinutes() - totalMinutes);
      const formatted = `${String(appointment.getHours()).padStart(2, '0')}:${String(appointment.getMinutes()).padStart(2, '0')}`;
      setAppointmentTime(formatted);
      setValue('appointmentTime', formatted);
    }
    const totalAmount = selectedServices.reduce((sum, service) => sum + service.price, 0) + safeNumber(watchTravelCharge);
    setPreviewTotal(totalAmount);
    setValue('totalAmount', totalAmount);
  }, [selectedServices, watchEventDate, watchReadyTime, watchTravelCharge, setValue]);

  useEffect(() => {
    const count = Math.max(1, watchGuestCount || 1);
    const current = guestFields.fields.length;
    if (count > current) {
      for (let i = current; i < count; i += 1) {
        guestFields.append({ name: '', contactNumber: '', whatsappNumber: '', services: [] });
      }
    } else if (count < current) {
      for (let i = current; i > count; i -= 1) {
        guestFields.remove(i - 1);
      }
    }
  }, [watchGuestCount, guestFields]);

  async function onSubmit(data: BookingFormValues) {
    const payload = {
      ...data,
      serviceIds: Array.isArray(data.serviceIds) ? data.serviceIds : [],
      guestCount: safeNumber(data.guestCount),
      travelCharge: safeNumber(data.travelCharge),
      totalAmount: safeNumber(data.totalAmount),
      paidAmount: safeNumber(data.paidAmount),
      appointmentTime,
      guests: data.guests.map((guest) => ({
        ...guest,
        services: Array.isArray(guest.services) ? guest.services : [],
      })),
    };
    const url = bookingId ? `/api/bookings/${bookingId}` : '/api/bookings';
    const method = bookingId ? 'PATCH' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      reset();
      onSuccess();
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Client</label>
          <select className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900" {...register('clientId')}>
            <option value="">Select client</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
          {errors.clientId && <p className="mt-1 text-sm text-red-600">{errors.clientId.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Booking Date</label>
          <Input type="date" {...register('bookingDate')} />
          {errors.bookingDate && <p className="mt-1 text-sm text-red-600">{errors.bookingDate.message}</p>}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Event Date</label>
          <Input type="date" {...register('eventDate')} />
          {errors.eventDate && <p className="mt-1 text-sm text-red-600">{errors.eventDate.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Ready Time</label>
          <Input type="time" {...register('readyTime')} />
          {errors.readyTime && <p className="mt-1 text-sm text-red-600">{errors.readyTime.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Appointment Time</label>
          <Input type="time" value={appointmentTime} disabled />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Guest Count</label>
          <Input type="number" min={1} max={10} {...register('guestCount', { valueAsNumber: true })} />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Booking Type</label>
          <select className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900" {...register('locationType')}>
            <option value="STUDIO">Studio</option>
            <option value="ON_SITE">On-site</option>
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Pickup Status</label>
          <select className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900" {...register('pickupStatus')}>
            <option value="NONE">None</option>
            <option value="PICKUP_ARRANGED">Pickup Arranged</option>
            <option value="NO_TRAVEL_CHARGE">No Travel Charge</option>
          </select>
        </div>
      </div>
      {watchLocationType === 'ON_SITE' && (
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Work Location</label>
            <Input {...register('workLocation')} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Travel Charge</label>
            <Input type="number" step="0.01" {...register('travelCharge', { valueAsNumber: true })} />
          </div>
        </div>
      )}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">Services</label>
        <div className="grid gap-2 md:grid-cols-2">
          {services.map((service) => (
            <label key={service.id} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
              <input type="checkbox" value={service.id} {...register('serviceIds')} />
              <span>{service.name} ({service.durationMinutes} min)</span>
            </label>
          ))}
        </div>
        {errors.serviceIds && <p className="mt-1 text-sm text-red-600">{errors.serviceIds.message}</p>}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Notes</label>
          <Textarea {...register('notes')} />
        </div>
        <div className="rounded-[1rem] border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Estimated total</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">₹{previewTotal.toFixed(2)}</p>
          <p className="mt-3 text-sm text-slate-600">Include travel charges for on-site bookings automatically.</p>
        </div>
      </div>
      <div>
        <h3 className="mb-4 text-base font-semibold text-slate-900">Guest Details</h3>
        <div className="space-y-4">
          {guestFields.fields.map((field, index) => (
            <div key={field.id} className="rounded-[1rem] border border-slate-200 bg-white p-4">
              <div className="mb-3 text-sm font-semibold text-slate-700">Guest {index + 1}</div>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Name</label>
                  <Input {...register(`guests.${index}.name` as const)} />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Contact</label>
                  <Input {...register(`guests.${index}.contactNumber` as const)} />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">WhatsApp</label>
                  <Input {...register(`guests.${index}.whatsappNumber` as const)} />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-700">Guest Services</label>
                <div className="grid gap-2 md:grid-cols-2 mt-2">
                  {services.map((svc) => (
                    <label key={svc.id} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm">
                      <input type="checkbox" value={svc.id} {...register(`guests.${index}.services` as const)} />
                      <span>{svc.name} ({svc.durationMinutes} min)</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Button type="submit" disabled={isSubmitting}>
        Create Booking
      </Button>
    </form>
  );
}
