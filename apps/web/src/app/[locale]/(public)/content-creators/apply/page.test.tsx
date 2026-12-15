import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import enMessages from '@/i18n/messages/en-US.json';
import ptMessages from '@/i18n/messages/pt-BR.json';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  submitContentCreatorApplication: vi.fn(),
  trackConversion: vi.fn(),
}));

vi.mock('@/lib/content-creators/actions', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/content-creators/actions')>();
  return {
    ...original,
    submitContentCreatorApplicationAction: mocks.submitContentCreatorApplication,
  };
});

vi.mock('@/lib/analytics/track-conversion', () => ({
  trackVerifiedConversion: mocks.trackConversion,
}));

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/content-creators/apply'),
}));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));

import ApplyPage from './page';

function renderApplication(locale = 'en-US') {
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt-BR' ? ptMessages : enMessages}>
      <ApplyPage />
    </NextIntlClientProvider>,
  );
}

describe('/content-creators/apply wizard (issue #105)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.submitContentCreatorApplication.mockResolvedValue({
      success: true,
      message: 'Application received! Our team will review it and reach out with next steps.',
      applicationId: 'proposal-1',
    });
  });

  afterEach(cleanup);

  it('takes a Portuguese applicant through all three steps without translating the submitted option values', async () => {
    const user = userEvent.setup();
    renderApplication('pt-BR');
    const next = () => user.click(screen.getByRole('button', { name: 'Continuar' }));
    await next();
    expect(screen.getByRole('alert')).toHaveTextContent('Informe seu nome');
    await user.type(screen.getByLabelText('Nome completo'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('E-mail'), 'ada@example.com');
    await user.selectOptions(screen.getByLabelText('Área de conteúdo'), 'Programação de jogos');
    await user.type(screen.getByLabelText(/Por que você/), 'Quero ensinar a criar jogos.');
    await next();
    expect(screen.getByText('Etapa 2 de 3 — Perfil de criador')).toHaveFocus();
    await user.type(screen.getByLabelText('Nome de usuário'), 'ada');
    await user.type(screen.getByLabelText('Biografia'), 'Crio jogos e ensino programação há muitos anos.');
    await user.click(screen.getByText('Cursos em texto'));
    await next();
    expect(screen.getByText('Etapa 3 de 3 — Primeiro curso')).toHaveFocus();
    await user.type(screen.getByLabelText('Título provisório do primeiro curso'), 'Meu jogo');
    await user.type(screen.getByLabelText('Para quem é o curso?'), 'Iniciantes em jogos');
    await user.type(screen.getByLabelText('Esboço do curso'), 'Como programar seu primeiro jogo');
    await user.click(screen.getByRole('button', { name: 'Enviar candidatura' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Recebemos sua candidatura');
    expect(mocks.submitContentCreatorApplication).toHaveBeenCalledWith(
      expect.objectContaining({ locale: 'pt-BR', focusArea: 'Game programming', preferredFormats: ['Written courses'] }),
    );
  });

  it('renders the three application steps', () => {
    renderApplication();

    expect(screen.getByRole('heading', { name: 'Apply to be a content creator' })).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 3 — Application')).toBeInTheDocument();
  });

  it('walks through application, creator profile, and first course setup, then submits', async () => {
    const user = userEvent.setup();
    renderApplication();

    // Step 1 — application.
    await user.type(screen.getByLabelText('Full name'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.selectOptions(screen.getByLabelText('Content area'), 'Game programming');
    await user.type(screen.getByLabelText('Why do you want to create with us?'), 'I have shipped three games and want to teach shader fundamentals.');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 2 — creator profile.
    expect(screen.getByText('Step 2 of 3 — Creator profile')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Creator handle'), 'shaderwizard');
    await user.type(screen.getByLabelText('Creator bio'), 'Graphics programmer with eight years of experience across indie and AAA teams.');
    await user.click(screen.getByText('Written courses'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 3 — first course setup.
    expect(screen.getByText('Step 3 of 3 — First course setup')).toBeInTheDocument();
    await user.type(screen.getByLabelText('First course working title'), 'Shader Basics for Game Developers');
    await user.type(screen.getByLabelText('Who is it for?'), 'Intermediate Unity developers new to shaders');
    await user.type(screen.getByLabelText('Course outline sketch'), 'Week 1: pipeline basics. Week 2: first shader. Week 3: lighting. Final: stylized water.');

    await user.click(screen.getByRole('button', { name: 'Submit application' }));

    await waitFor(() => expect(screen.getByText(/Application received!/i)).toBeInTheDocument());

    expect(mocks.submitContentCreatorApplication).toHaveBeenCalledTimes(1);
    const payload = mocks.submitContentCreatorApplication.mock.calls[0][0];
    expect(payload.name).toBe('Ada Lovelace');
    expect(payload.email).toBe('ada@example.com');
    expect(payload.focusArea).toBe('Game programming');
    expect(payload.creatorHandle).toBe('shaderwizard');
    expect(payload.preferredFormats).toEqual(['Written courses']);
    expect(payload.courseTitle).toBe('Shader Basics for Game Developers');

    // Verified application_submitted conversion (#1222): exactly one, with the
    // authoritative proposal id returned by the backend.
    expect(mocks.trackConversion).toHaveBeenCalledTimes(1);
    expect(mocks.trackConversion).toHaveBeenCalledWith({
      milestone: 'application_submitted',
      status: 'completed',
      authoritativeId: 'proposal-1',
    });
  });

  it('does not track a conversion when the submission fails', async () => {
    mocks.submitContentCreatorApplication.mockResolvedValue({ success: false, error: 'Submission failed.' });
    const user = userEvent.setup();
    renderApplication();

    await user.type(screen.getByLabelText('Full name'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.selectOptions(screen.getByLabelText('Content area'), 'Game programming');
    await user.type(screen.getByLabelText('Why do you want to create with us?'), 'I have shipped three games and want to teach shader fundamentals.');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.type(screen.getByLabelText('Creator handle'), 'shaderwizard');
    await user.type(screen.getByLabelText('Creator bio'), 'Graphics programmer with eight years of experience across indie and AAA teams.');
    await user.click(screen.getByText('Written courses'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.type(screen.getByLabelText('First course working title'), 'Shader Basics for Game Developers');
    await user.type(screen.getByLabelText('Who is it for?'), 'Intermediate Unity developers new to shaders');
    await user.type(screen.getByLabelText('Course outline sketch'), 'Week 1: pipeline basics. Week 2: first shader. Week 3: lighting. Final: stylized water.');

    await user.click(screen.getByRole('button', { name: 'Submit application' }));

    expect(await screen.findByText('Submission failed.')).toBeInTheDocument();
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });

  it('does not track a conversion when the confirmation carries no application id', async () => {
    mocks.submitContentCreatorApplication.mockResolvedValue({
      success: true,
      message: 'Application received! Our team will review it and reach out with next steps.',
    });
    const user = userEvent.setup();
    renderApplication();

    await user.type(screen.getByLabelText('Full name'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.selectOptions(screen.getByLabelText('Content area'), 'Game programming');
    await user.type(screen.getByLabelText('Why do you want to create with us?'), 'I have shipped three games and want to teach shader fundamentals.');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.type(screen.getByLabelText('Creator handle'), 'shaderwizard');
    await user.type(screen.getByLabelText('Creator bio'), 'Graphics programmer with eight years of experience across indie and AAA teams.');
    await user.click(screen.getByText('Written courses'));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.type(screen.getByLabelText('First course working title'), 'Shader Basics for Game Developers');
    await user.type(screen.getByLabelText('Who is it for?'), 'Intermediate Unity developers new to shaders');
    await user.type(screen.getByLabelText('Course outline sketch'), 'Week 1: pipeline basics. Week 2: first shader. Week 3: lighting. Final: stylized water.');

    await user.click(screen.getByRole('button', { name: 'Submit application' }));

    await waitFor(() => expect(screen.getByText(/Application received!/i)).toBeInTheDocument());
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });

  it('blocks continuing past step 1 with incomplete data', async () => {
    const user = userEvent.setup();
    renderApplication();

    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByText('Your name is required.')).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 3 — Application')).toBeInTheDocument();
  });
});
