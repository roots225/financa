import { Component, DestroyRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiError, AuthApiService } from '../../core/api';
import { LucideIconComponent } from '../../core/lucide-icon.component';
import { ToastService } from '../../core/toast.service';

type RoleType = 'pme' | 'bank' | 'auditor';

interface RoleConfig {
  id: RoleType;
  title: string;
  subtitle: string;
  badge: string;
  placeholder: string;
  defaultEmail: string;
  icon: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LucideIconComponent],
  templateUrl: './login.html',
})
export class LoginPage {
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly authApi = inject(AuthApiService);
  private readonly destroyRef = inject(DestroyRef);

  readonly selectedRole = signal<RoleType>('pme');
  readonly showPassword = signal(false);
  readonly mfaMethod = signal<'otp' | 'pki'>('otp');
  readonly rememberMe = signal(true);
  readonly authState = signal<'idle' | 'authenticating' | 'success'>('idle');

  userCredential = 'dg@di-techsarl.ci';
  passwordField = 'Financa2026!';

  readonly roles: Record<RoleType, RoleConfig> = {
    pme: {
      id: 'pme',
      title: 'Entreprise / PME',
      subtitle: 'Trésorerie & États OHADA',
      badge: 'SIRET / Matricule PME',
      placeholder: 'ex: dg@di-techsarl.ci',
      defaultEmail: 'dg@di-techsarl.ci',
      icon: 'building',
    },
    bank: {
      id: 'bank',
      title: 'Banque & Prêteur',
      subtitle: 'Comité Risque & Décision',
      badge: 'Code Swift / Matricule Risque',
      placeholder: 'ex: daf@alladjey-holding.ci',
      defaultEmail: 'daf@alladjey-holding.ci',
      icon: 'landmark',
    },
    auditor: {
      id: 'auditor',
      title: 'Tiers / Auditeur',
      subtitle: 'ONECCA & Certification',
      badge: 'Agrément ONECCA / N° Registre',
      placeholder: 'ex: caka@fiduciaire-eburnie.ci',
      defaultEmail: 'caka@fiduciaire-eburnie.ci',
      icon: 'shield-check',
    },
  };

  selectRole(role: RoleType): void {
    this.selectedRole.set(role);
    this.userCredential = this.roles[role].defaultEmail;
  }

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  handleAuth(event: Event): void {
    event.preventDefault();
    if (this.authState() !== 'idle') return;

    this.authState.set('authenticating');

    const credential = this.userCredential.trim();
    const payload = credential.includes('@')
      ? { email: credential, password: this.passwordField }
      : { username: credential, password: this.passwordField };

    this.authApi
      .loginCreate(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.authState.set('success');
          this.toast.show(
            `Session JWT validée (${this.roles[this.selectedRole()].title})`,
            'success',
            'check-circle',
          );
          void this.router.navigate(['/dashboard']);
        },
        error: (err: ApiError) => {
          this.authState.set('idle');
          this.toast.show(err.message, 'error', 'alert-circle');
        },
      });
  }
}
