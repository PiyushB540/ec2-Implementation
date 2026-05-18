import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormService, FormData } from '../../services/form.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-table',
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.css']
})
export class TableComponent implements OnInit, OnDestroy {
  formDataList: FormData[] = [];
  loading = false;
  noData = false;
  private destroy$ = new Subject<void>();

  constructor(private formService: FormService) { }

  ngOnInit(): void {
    this.loadData();
    this.subscribeToFormData();
  }

  loadData(): void {
    this.loading = true;
    this.formService.getAllForms().subscribe(
      (response: any) => {
        this.loading = false;
        if (response.success) {
          this.formDataList = response.data;
          this.noData = this.formDataList.length === 0;
        }
      },
      (error) => {
        this.loading = false;
        console.error('Error loading data:', error);
        this.noData = true;
      }
    );
  }

  subscribeToFormData(): void {
    this.formService.formData$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.formDataList = data;
        this.noData = data.length === 0;
      });
  }

  deleteRecord(id: string | undefined): void {
    if (!id) return;

    if (confirm('Are you sure you want to delete this record?')) {
      this.formService.deleteForm(id).subscribe(
        (response: any) => {
          if (response.success) {
            this.formDataList = this.formDataList.filter(item => item.id !== id);
            this.noData = this.formDataList.length === 0;
            this.formService.updateFormDataInMemory(this.formDataList);
          }
        },
        (error) => {
          console.error('Error deleting record:', error);
          alert('Error deleting record');
        }
      );
    }
  }

  refreshData(): void {
    this.loadData();
  }

  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
