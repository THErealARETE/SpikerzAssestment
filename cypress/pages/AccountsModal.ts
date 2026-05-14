import { Selectors } from '../support/selectors';

export class AccountsModal {
  assertIsLoaded(): void {
    cy.contains(Selectors.accountsModal.title).should('be.visible');
  }

  /** Clicks the "Select All" control to select every account at once. */
  selectAll(): void {
    cy.contains(Selectors.accountsModal.selectAll).should('be.visible').click();
  }

  /**
   * Selects a single account by its 1-based position in the list.
   * Prefer `selectByTitle` when the target channel name is known — position-based
   * selection breaks silently if the list is reordered or shortened.
   */
  selectNth(n: number): void {
    cy.get(Selectors.accountsModal.container)
      .find('input[type="checkbox"]')
      .eq(n - 1)
      .check();
  }

  /**
   * Selects the account whose display title matches `title` exactly.
   * Use this instead of `selectNth` whenever the target channel is known by name —
   * it is order-independent and fails with a clear message if the channel is absent.
   */
  selectByTitle(title: string): void {
    cy.get(Selectors.accountsModal.container)
      .contains(title)
      .closest('li, [role="listitem"], [class*="account"]')
      .find('input[type="checkbox"]')
      .check();
  }

  /** Clicks the confirm/choose button to apply the current selection. */
  confirm(): void {
    cy.contains('button', Selectors.accountsModal.confirmButton)
      .should('not.be.disabled')
      .click();
  }
}
