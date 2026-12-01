"use client";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { business } from "@/lib/business";
import type { RequestInput } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { ReceiptToast } from "./editorial-ui";

export function RequestPanel({project}: {project?: string}) {
  const [kind, setKind] = useState<RequestInput["kind"]>("quotation");
  const [result, setResult] = useState<{message: string; success: boolean} | null>(null);
  const requestKey = useRef("");
  const { register, handleSubmit, setValue, reset, unregister, formState: { errors, isSubmitting } } = useForm<RequestInput>({
    resolver: async (...args) => {
      const [{zodResolver},{requestSchema}] = await Promise.all([import("@hookform/resolvers/zod"),import("@/lib/schema")]);
      return zodResolver(requestSchema)(...args);
    },
    defaultValues: {kind: "quotation", website: "", consent: false, project},
  });

  async function submit(data: RequestInput) {
    setResult(null);
    requestKey.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/requests", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({...data, requestKey: requestKey.current})});
      const payload = await response.json();
      setResult({message: response.ok ? payload.message + " Reference: " + payload.reference : payload.message, success: response.ok});
      if (response.ok) {reset({kind, website:"", consent:false, project}); requestKey.current = "";}
      else if (response.status < 500) requestKey.current = "";
    } catch {
      setResult({message:"Connection interrupted. Try again or call iL Solar.", success:false});
    }
  }

  return <div className="request-panel">
    <div className="filters" aria-label="Request type">{([["quotation","Quotation"],["appointment","Consultation or visit"],["enquiry","General enquiry"]] as const).map(([value,label]) =>
      <button key={value} type="button" aria-pressed={kind === value} disabled={isSubmitting} onClick={() => {
        if (kind === value) return;
        setKind(value);
        setValue("kind",value);
        if (value !== "appointment") unregister(["visitType","preferredDate","preferredTime"]);
        if (value !== "quotation") unregister(["propertyType","monthlyBill","roofArea","serviceNeeds"]);
        setResult(null);
        requestKey.current = "";
      }}>{label}</button>
    )}</div>
    <h3>{kind === "quotation" ? "Request a quotation" : kind === "appointment" ? "Request a consultation or site visit" : "Send an enquiry"}</h3>
    {kind === "appointment" && <p>Appointments stay pending until iL Solar confirms availability.</p>}
    <form onSubmit={event=>void handleSubmit(submit)(event)} noValidate onChange={() => {requestKey.current = "";}}>
      <input type="hidden" {...register("kind")}/>
      {project && <input type="hidden" {...register("project")}/>}
      <fieldset disabled={isSubmitting} className="request-fields">
      <div className="fields">
        <div><label>Name<input {...register("name")} autoComplete="name" required maxLength={100} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined}/></label>{errors.name && <small id="name-error">{errors.name.message}</small>}</div>
        <div><label>Phone<input {...register("phone")} type="tel" autoComplete="tel" required maxLength={22} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined}/></label>{errors.phone && <small id="phone-error">{errors.phone.message}</small>}</div>
        <div><label>Email (optional)<input {...register("email")} type="email" autoComplete="email" maxLength={254} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined}/></label>{errors.email && <small id="email-error">{errors.email.message}</small>}</div>
        <div><label>Site location<input {...register("location")} required maxLength={180} aria-invalid={!!errors.location} aria-describedby={errors.location ? "location-error" : undefined}/></label>{errors.location && <small id="location-error">{errors.location.message}</small>}</div>
        {kind === "appointment" && <><label>Appointment type<select {...register("visitType")} defaultValue="consultation"><option value="consultation">Consultation</option><option value="site_visit">Site visit</option></select></label><div><label>Preferred date (optional)<input type="date" {...register("preferredDate")} aria-invalid={!!errors.preferredDate} aria-describedby={errors.preferredDate ? "date-error" : undefined}/></label>{errors.preferredDate && <small id="date-error">{errors.preferredDate.message}</small>}</div></>}
      </div>
      {kind === "appointment" && <label>Preferred time in IST (optional)<select {...register("preferredTime")} aria-describedby={errors.preferredTime ? "time-error" : undefined}><option value="">Any time</option>{Array.from({length:24},(_,hour)=>String(hour).padStart(2,"0")+":00").map(time=><option key={time}>{time}</option>)}</select>{errors.preferredTime && <small id="time-error">{errors.preferredTime.message}</small>}</label>}
      {kind === "quotation" && <div className="fields">
        <label>Property type (optional)<select {...register("propertyType",{setValueAs:value=>value||undefined})}><option value="">Choose a property type</option>{["residential","commercial","industrial","land","other"].map(value=><option key={value} value={value}>{value[0].toUpperCase()+value.slice(1)}</option>)}</select></label>
        <label>Monthly bill in ₹ (optional)<input {...register("monthlyBill")} type="number" min="0" step=".01"/>{errors.monthlyBill && <small>{errors.monthlyBill.message}</small>}</label>
        <label>Usable rooftop area in m² (optional)<input {...register("roofArea")} type="number" min="0" step=".01"/>{errors.roofArea && <small>{errors.roofArea.message}</small>}</label>
        <label>Services to discuss (optional)<input {...register("serviceNeeds")} maxLength={300}/></label>
      </div>}
      <label>Project details (optional)<textarea {...register("details")} rows={3} maxLength={2000}/></label>
      <div hidden><label>Website<input {...register("website")} tabIndex={-1} autoComplete="off"/></label></div>
      <label className="check"><input type="checkbox" {...register("consent")} required aria-describedby={errors.consent ? "consent-error" : undefined}/> I agree that iL Solar can contact me about this request.</label>
      {errors.consent && <small id="consent-error">{errors.consent.message}</small>}
      <p className="form-note"><a href="/privacy">Read the privacy notice.</a></p>
      </fieldset>
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending…" : "Send request"}</Button>
      {result && (result.success ? <ReceiptToast message={result.message} onDismiss={()=>setResult(null)}/> : <p role="alert">{result.message} <a href={"tel:" + business.tel}>{business.phone}</a></p>)}
    </form>
  </div>;
}


