import type { FC } from 'hono/jsx';
import type { Component } from '../../types';

export const EditComponent: FC<{ component: Component }> = ({ component }) => (
  <>
    <div class="card">
      <h1>Edit component</h1>
      <form method="post" action={`/admin/components/${component.id}/edit`}>
        <label for="name">Name</label>
        <input type="text" id="name" name="name" value={component.name} required />
        <label for="description">Description</label>
        <input type="text" id="description" name="description" value={component.description} />
        <button type="submit">Save changes</button>
      </form>
    </div>

    <div class="card">
      <h2>Delete component</h2>
      <p class="muted">
        Deleting a component removes it from the status page and from any past incidents'
        "affected components" list. Incident titles and update timelines are unaffected.
      </p>
      <form method="post" action={`/admin/components/${component.id}/delete`}>
        <button type="submit" class="secondary">
          Delete "{component.name}"
        </button>
      </form>
    </div>
  </>
);
