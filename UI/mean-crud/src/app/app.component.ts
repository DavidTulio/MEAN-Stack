import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'booksapp';
  readonly APIUrl = "http://localhost:5038/api/books/";

  constructor(private http: HttpClient) {}

  books: any = [];
  editMode: boolean = false;
  editingId: any = null;

  refreshBooks() {
    this.http.get(this.APIUrl + 'GetBooks').subscribe(data => {
      this.books = data;
    });
  }

  ngOnInit() {
    this.refreshBooks();
  }

  private getVal(id: string): string {
    return (<HTMLInputElement>document.getElementById(id)).value;
  }

  private setVal(id: string, val: string) {
    (<HTMLInputElement>document.getElementById(id)).value = val;
  }

  private clearForm() {
    ['newBook', 'newDesc', 'newPrice', 'newAuthor', 'newGenre'].forEach(id => this.setVal(id, ''));
  }

  addBook() {
    const formData = new FormData();
    formData.append("title", this.getVal("newBook"));
    formData.append("description", this.getVal("newDesc"));
    formData.append("price", this.getVal("newPrice"));
    formData.append("author", this.getVal("newAuthor"));
    formData.append("genre", this.getVal("newGenre"));

    this.http.post(this.APIUrl + 'AddBook', formData).subscribe(data => {
      alert(data);
      this.clearForm();
      this.refreshBooks();
    });
  }

  deleteBook(id: any) {
    this.http.delete(this.APIUrl + 'DeleteBook?id=' + id).subscribe(data => {
      alert(data);
      this.refreshBooks();
    });
  }

  startEdit(book: any) {
    this.editMode = true;
    // book.id is stored as a string in MongoDB (e.g. "1", "2")
    this.editingId = book.id;
    console.log('Editing book with id:', this.editingId, book);

    this.setVal("newBook",   book.title  ?? '');
    this.setVal("newDesc",   book.desc   ?? '');
    this.setVal("newPrice",  String(book.price ?? ''));
    this.setVal("newAuthor", book.author ?? '');
    this.setVal("newGenre",  book.genre  ?? '');

    document.querySelector('.form-section')?.scrollIntoView({ behavior: 'smooth' });
  }

  updateBook() {
    const body = {
      title:       this.getVal("newBook"),
      description: this.getVal("newDesc"),
      price:       this.getVal("newPrice"),
      author:      this.getVal("newAuthor"),
      genre:       this.getVal("newGenre")
    };

    console.log('Sending update for id:', this.editingId, body);

    this.http.put(this.APIUrl + 'UpdateBook?id=' + this.editingId, body).subscribe({
      next: (data) => {
        alert(data);
        this.cancelEdit();
        this.refreshBooks();
      },
      error: (err) => {
        // Show full error detail
        const detail = err.error?.error || err.message;
        alert('Update failed: ' + detail);
        console.error('Update error:', err);
      }
    });
  }

  cancelEdit() {
    this.editMode = false;
    this.editingId = null;
    this.clearForm();
  }
}
