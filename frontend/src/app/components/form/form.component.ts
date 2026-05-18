import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormService, FormData } from '../../services/form.service';

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.css']
})
export class FormComponent implements OnInit {
  form!: FormGroup;
  submitted = false;
  loading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private formService: FormService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(): void {
    this.form = this.formBuilder.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]]
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';

    if (this.form.invalid) {
      return;
    }

    this.loading = true;

    const formData: FormData = {
      firstName: this.form.value.firstName,
      lastName: this.form.value.lastName,
      email: this.form.value.email,
      phone: this.form.value.phone
    };

    this.formService.createForm(formData).subscribe(
      (response: any) => {
        this.loading = false;
        if (response.success) {
          this.successMessage = response.message;
          this.form.reset();
          this.submitted = false;
          this.formService.loadFormData();
          setTimeout(() => {
            this.successMessage = '';
          }, 3000);
        }
      },
      (error) => {
        this.loading = false;
        this.errorMessage = error.error?.message || 'Error submitting form';
        console.error('Form submission error:', error);
      }
    );
  }

  resetForm(): void {
    this.form.reset();
    this.submitted = false;
    this.successMessage = '';
    this.errorMessage = '';
  }
}
