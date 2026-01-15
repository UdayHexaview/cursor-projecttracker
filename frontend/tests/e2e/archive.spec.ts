import { test, expect } from '@playwright/test';

test('Project archive flow', async ({ page }) => {
    let projectsResponse: any[] = [
        {
            id: '1',
            name: 'Active Project',
            archived_at: null,
            created_at: '2024-01-01T10:00:00Z',
        },
    ];

    // Dynamic mock for project list
    await page.route('**/api/v1/projects', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(projectsResponse),
        });
    });

    // Mock the archive API
    await page.route('**/api/v1/projects/1/archive', async (route) => {
        // When archived, update the state that our list mock uses
        projectsResponse = [
            {
                id: '1',
                name: 'Active Project',
                archived_at: '2024-02-01T12:00:00Z',
                created_at: '2024-01-01T10:00:00Z',
            },
        ];

        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                id: '1',
                archived_at: '2024-02-01T12:00:00Z',
            }),
        });
    });

    // Go to the dashboard
    await page.goto('/');

    // Check initial state
    await expect(page.getByText('Active Project')).toBeVisible();
    await expect(page.getByText('Active', { exact: true })).toBeVisible();

    // Click Archive button
    await page.getByRole('button', { name: 'Archive', exact: true }).click();

    // Check if modal appears
    await expect(page.getByRole('heading', { name: 'Archive Project' })).toBeVisible();

    // Click confirm in modal
    await page.getByRole('button', { name: 'Archive Project' }).click();

    // Check for success toast
    await expect(page.getByText('Project "Active Project" archived successfully')).toBeVisible();

    // The Modal should be gone
    await expect(page.getByRole('heading', { name: 'Archive Project' })).not.toBeVisible();

    // Wait for the status badge to update to 'Archived' (refresh should be triggered)
    await expect(page.getByText('Archived', { exact: true })).toBeVisible({ timeout: 10000 });
});
