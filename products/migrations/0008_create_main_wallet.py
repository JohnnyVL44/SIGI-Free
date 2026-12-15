from django.db import migrations


def create_main_wallet(apps, schema_editor):
    Wallet = apps.get_model('products', 'Wallet')

    Wallet.objects.get_or_create(
        id=1,
        defaults={
            'name': 'Caja principal',
            'description': 'Wallet principal de SIGI Free',
            'total': 0
        }
    )


class Migration(migrations.Migration):

    dependencies = [
        ('products', '0007_wallet_wallettransaction'),
    ]

    operations = [
        migrations.RunPython(create_main_wallet, migrations.RunPython.noop),
    ]