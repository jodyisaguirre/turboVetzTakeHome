import { Permission, Role } from '@org/data';
import { hasPermission } from './auth.js';

describe('RBAC permissions', () => {
  describe('Viewer', () => {
    it('allows a viewer to read tasks', () => {
      expect(
        hasPermission(Role.VIEWER, Permission.TASK_READ),
      ).toBe(true);
    });

    it('prevents a viewer from creating tasks', () => {
      expect(
        hasPermission(Role.VIEWER, Permission.TASK_CREATE),
      ).toBe(false);
    });

    it('prevents a viewer from updating tasks', () => {
      expect(
        hasPermission(Role.VIEWER, Permission.TASK_UPDATE),
      ).toBe(false);
    });

    it('prevents a viewer from deleting tasks', () => {
      expect(
        hasPermission(Role.VIEWER, Permission.TASK_DELETE),
      ).toBe(false);
    });

    it('prevents a viewer from reading audit logs', () => {
      expect(
        hasPermission(Role.VIEWER, Permission.AUDIT_READ),
      ).toBe(false);
    });
  });

  describe('Admin', () => {
    it('allows an admin to read tasks', () => {
      expect(
        hasPermission(Role.ADMIN, Permission.TASK_READ),
      ).toBe(true);
    });

    it('allows an admin to create tasks', () => {
      expect(
        hasPermission(Role.ADMIN, Permission.TASK_CREATE),
      ).toBe(true);
    });

    it('allows an admin to update tasks', () => {
      expect(
        hasPermission(Role.ADMIN, Permission.TASK_UPDATE),
      ).toBe(true);
    });

    it('allows an admin to delete tasks', () => {
      expect(
        hasPermission(Role.ADMIN, Permission.TASK_DELETE),
      ).toBe(true);
    });

    it('allows an admin to read audit logs', () => {
      expect(
        hasPermission(Role.ADMIN, Permission.AUDIT_READ),
      ).toBe(true);
    });
  });

  describe('Owner', () => {
    it('allows an owner to read tasks', () => {
      expect(
        hasPermission(Role.OWNER, Permission.TASK_READ),
      ).toBe(true);
    });

    it('allows an owner to create tasks', () => {
      expect(
        hasPermission(Role.OWNER, Permission.TASK_CREATE),
      ).toBe(true);
    });

    it('allows an owner to update tasks', () => {
      expect(
        hasPermission(Role.OWNER, Permission.TASK_UPDATE),
      ).toBe(true);
    });

    it('allows an owner to delete tasks', () => {
      expect(
        hasPermission(Role.OWNER, Permission.TASK_DELETE),
      ).toBe(true);
    });

    it('allows an owner to read audit logs', () => {
      expect(
        hasPermission(Role.OWNER, Permission.AUDIT_READ),
      ).toBe(true);
    });
  });
});