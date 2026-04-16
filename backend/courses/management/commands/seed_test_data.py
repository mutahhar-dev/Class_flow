from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = 'Seed database using create_test_data.py script'

    def handle(self, *args, **options):
        try:
            # Import the existing script and run it
            import create_test_data
            create_test_data.create_test_data()
            self.stdout.write(self.style.SUCCESS('Seed data created successfully.'))
        except Exception as e:
            self.stderr.write(self.style.ERROR(f'Failed to seed data: {e}'))
            raise
