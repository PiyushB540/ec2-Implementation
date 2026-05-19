import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

export interface FormData {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class FormService {
  private apiUrl = `${environment.apiUrl}/forms`;
  private formDataSubject = new BehaviorSubject<FormData[]>([]);
  public formData$ = this.formDataSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadFormData();
  }

  loadFormData(): void {
    this.getAllForms().subscribe(
      (response: any) => {
        if (response.success) {
          this.formDataSubject.next(response.data);
        }
      },
      (error) => console.error('Error loading form data:', error)
    );
  }

  getAllForms(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  createForm(data: FormData): Observable<any> {
    return this.http.post<any>(this.apiUrl, data);
  }

  updateForm(id: string, data: FormData): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, data);
  }

  deleteForm(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }

  getFormById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  updateFormDataInMemory(data: FormData[]): void {
    this.formDataSubject.next(data);
  }
}
